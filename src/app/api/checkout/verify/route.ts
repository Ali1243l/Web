import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { supabase } from '@/lib/supabase'

export async function POST(req: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: 'Stripe is not configured' }, { status: 500 })
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2026-02-25.clover',
  })

  try {
    const { sessionId } = await req.json()

    if (!sessionId) {
      return NextResponse.json({ error: 'Session ID is required' }, { status: 400 })
    }

    // 1. Retrieve the Stripe session
    const session = await stripe.checkout.sessions.retrieve(sessionId)

    if (session.payment_status !== 'paid') {
      return NextResponse.json({ error: 'Payment not completed' }, { status: 400 })
    }

    // 2. Check if order already exists for this session to avoid duplicates
    const { data: existingOrder } = await supabase
      .from('orders')
      .select('id')
      .eq('stripe_session_id', sessionId)
      .single()

    if (existingOrder) {
      return NextResponse.json({ success: true, alreadyProcessed: true })
    }

    // 3. Extract metadata
    const userId = session.metadata?.userId
    const items = JSON.parse(session.metadata?.items || '[]')

    if (!userId || items.length === 0) {
      return NextResponse.json({ error: 'Invalid session metadata' }, { status: 400 })
    }

    // 4. Create orders in database
    const orders = items.map((item: { product_id: string; price: number }) => ({
      user_id: userId,
      product_id: item.product_id,
      payment_method: 'stripe',
      stripe_session_id: sessionId,
      amount: item.price,
      status: 'completed', // Stripe orders are automatically completed after payment
      contact_info: session.customer_email || 'Stripe Checkout'
    }))

    const { error: dbError } = await supabase.from('orders').insert(orders)

    if (dbError) throw dbError

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Stripe verification error:', error)
    const message = error instanceof Error ? error.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
