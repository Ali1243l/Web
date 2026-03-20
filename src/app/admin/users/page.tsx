/* eslint-disable @next/next/no-img-element */
'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Loader2, Users, Shield, Trophy, Ban } from 'lucide-react'

type Profile = {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'user' | 'blocked'
  total_spent: number
  level: string
  avatar_url: string
  created_at: string
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsers()
  }, [])

  async function fetchUsers() {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      
    if (!error && data) {
      setUsers(data as Profile[])
    }
    setLoading(false)
  }

  const handleUpdateRole = async (userId: string, newRole: 'admin' | 'user' | 'blocked') => {
    const messages = {
      'admin': 'هل أنت متأكد من ترقية هذا المستخدم ليصبح مدير (Admin) بجميع الصلاحيات؟',
      'user': 'هل أنت متأكد من تحويل هذا المستخدم إلى مستخدم عادي (فك الحظر / سحب الإدارة)؟',
      'blocked': 'هل أنت متأكد من حظر هذا المستخدم؟ لن يتمكن من تصفح الموقع.'
    }

    if (!confirm(messages[newRole])) return

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId)

      if (error) throw error

      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u))
    } catch (err: unknown) {
      alert('حدث خطأ: ' + (err instanceof Error ? err.message : String(err)))
    }
  }

  if (loading && users.length === 0) {
    return <div className="flex justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-6">
        <h1 className="text-3xl font-bold text-foreground">إدارة الأعضاء</h1>
        <p className="mt-2 text-muted-foreground">استعرض جميع المستخدمين المسجلين، مستوى إنفاقهم، وتحكم بصلاحياتهم.</p>
      </div>

      <div className="rounded-xl border border-white/10 bg-secondary/20 overflow-hidden">
        <table className="w-full text-right text-sm text-muted-foreground">
          <thead className="bg-secondary/50 text-xs font-semibold uppercase text-foreground">
            <tr>
              <th className="px-6 py-4">المستخدم</th>
              <th className="px-6 py-4">المستوى والمصاريف</th>
              <th className="px-6 py-4">الصلاحية (الرتبة)</th>
              <th className="px-6 py-4 text-center">إجراءات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((user) => (
              <tr key={user.id} className="transition-colors hover:bg-white/5">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-secondary border border-white/10">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
                          <Users className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="font-bold text-foreground">{user.email || 'بدون إيميل'}</div>
                      <div className="text-xs text-muted-foreground opacity-60 mt-1">{user.full_name || 'بدون اسم'}</div>
                    </div>
                  </div>
                </td>
                
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="inline-flex w-fit items-center gap-1 rounded bg-secondary/50 px-2 py-1 text-xs font-medium text-primary border border-primary/20">
                      <Trophy className="h-3 w-3" />
                      {user.level}
                    </span>
                    <span className="text-xs font-bold text-emerald-400">{user.total_spent} د.ع</span>
                  </div>
                </td>

                <td className="px-6 py-4">
                  {user.role === 'admin' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/20 px-3 py-1 font-semibold text-purple-400 border border-purple-500/20">
                      <Shield className="h-4 w-4" />
                      مدير (Admin)
                    </span>
                  ) : user.role === 'blocked' ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3 py-1 font-semibold text-red-400 border border-red-500/20">
                      <Ban className="h-4 w-4" />
                      محظور
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-zinc-500/20 px-3 py-1 font-medium border border-zinc-500/20">
                      <Users className="h-4 w-4" />
                      مستخدم
                    </span>
                  )}
                </td>

                <td className="px-6 py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <select
                      value={user.role}
                      onChange={(e) => handleUpdateRole(user.id, e.target.value as 'admin' | 'user' | 'blocked')}
                      className="rounded-lg border border-white/10 bg-secondary/50 px-3 py-2 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary"
                    >
                      <option value="user">مستخدم عادي</option>
                      <option value="admin">مدير (Admin)</option>
                      <option value="blocked">محظور (Blocked)</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
