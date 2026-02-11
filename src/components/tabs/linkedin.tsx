'use client'

import { useState } from 'react'
import { Linkedin, Calendar, TrendingUp, Send, Plus, Eye, Heart, MessageCircle, Repeat2, Clock } from 'lucide-react'

interface Post {
  id: string
  content: string
  scheduledDate: string | null
  publishedDate: string | null
  status: 'draft' | 'scheduled' | 'published'
  type: 'text' | 'article' | 'carousel'
  engagement: { views: number; likes: number; comments: number; reposts: number } | null
}

const SAMPLE_POSTS: Post[] = [
  {
    id: 'p1', type: 'text', status: 'published', publishedDate: '2026-02-03',
    scheduledDate: null,
    content: '🏨 NYC Hotel Transaction Market Update — Q1 2026\n\nRevPAR up 4.2% YoY. New supply declining. Cap rates compressing 25-50bps in select-service.\n\nInstitutional capital is coming back. We\'re seeing the most active buyer pool since 2019.\n\nFull report available — DM me.\n\n#HotelInvestment #NYC #CRE #HospitalityRealEstate',
    engagement: { views: 4280, likes: 67, comments: 12, reposts: 8 },
  },
  {
    id: 'p2', type: 'article', status: 'published', publishedDate: '2026-01-27',
    scheduledDate: null,
    content: 'Why Hotel Owners Should Be Thinking About Their Exit Strategy Now\n\nMarket conditions favor sellers in 2026. Here\'s what the data says and how to position your asset.\n\n#Hotels #ExitStrategy #HotelSales',
    engagement: { views: 2840, likes: 43, comments: 8, reposts: 5 },
  },
  {
    id: 'p3', type: 'text', status: 'scheduled', scheduledDate: '2026-02-10',
    publishedDate: null,
    content: '🎯 Just closed: 414 Hotel NYC — 22-key boutique in Midtown West.\n\n$15M sale price. Off-market. 45-day close.\n\nCongrats to all parties involved.\n\n#DealClosed #HotelSales #NYC',
    engagement: null,
  },
  {
    id: 'p4', type: 'text', status: 'draft', scheduledDate: null,
    publishedDate: null,
    content: 'The "succession planning" conversation is the most important one I have with hotel owners.\n\n60% of independent hotel owners are over 60. Many built these properties from the ground up.\n\nHere\'s how to approach the transition thoughtfully...',
    engagement: null,
  },
  {
    id: 'p5', type: 'carousel', status: 'draft', scheduledDate: null,
    publishedDate: null,
    content: '5 Things Every Hotel Buyer Should Know Before Making an Offer\n\n1. Trailing-12 vs. Forward NOI\n2. PIP exposure and timing\n3. Franchise transfer requirements\n4. Ground lease implications\n5. Management transition costs',
    engagement: null,
  },
]

const CONTENT_IDEAS = [
  { topic: 'Market Update', frequency: 'Monthly', next: 'Mar 1' },
  { topic: 'Deal Closed Announcement', frequency: 'Per close', next: 'TBD' },
  { topic: 'Industry Insight / Opinion', frequency: 'Bi-weekly', next: 'Feb 14' },
  { topic: 'Minority Hotelier Spotlight', frequency: 'Monthly', next: 'Feb 20' },
  { topic: 'Hotel Operations Tip', frequency: 'Weekly', next: 'Feb 12' },
]

export function LinkedInTab() {
  const [posts] = useState(SAMPLE_POSTS)
  const [tab, setTab] = useState<'posts' | 'calendar' | 'analytics'>('posts')
  const [filter, setFilter] = useState<'all' | 'draft' | 'scheduled' | 'published'>('all')

  const filtered = filter === 'all' ? posts : posts.filter(p => p.status === filter)
  const totalViews = posts.reduce((s, p) => s + (p.engagement?.views || 0), 0)
  const totalEngagement = posts.reduce((s, p) => s + (p.engagement?.likes || 0) + (p.engagement?.comments || 0) + (p.engagement?.reposts || 0), 0)
  const engRate = totalViews > 0 ? ((totalEngagement / totalViews) * 100).toFixed(1) : '0'

  return (
    <div className="flex-1 overflow-auto p-4">
      {/* KPI strip */}
      <div className="mb-4 grid grid-cols-4 gap-3">
        {[
          { label: 'Total Views', value: totalViews.toLocaleString(), color: '#4A90D9', icon: Eye },
          { label: 'Engagement', value: totalEngagement.toString(), color: '#5A9E68', icon: Heart },
          { label: 'Eng. Rate', value: `${engRate}%`, color: '#C17F4E', icon: TrendingUp },
          { label: 'Scheduled', value: posts.filter(p => p.status === 'scheduled').length.toString(), color: '#8F84B8', icon: Clock },
        ].map((k, i) => (
          <div key={i} className="rounded-md border border-border bg-bg-secondary p-2.5" style={{ borderTopColor: k.color, borderTopWidth: 2 }}>
            <div className="flex items-center gap-1 text-[7px] uppercase tracking-wider text-text-ghost">
              <k.icon size={10} /> {k.label}
            </div>
            <div className="mt-1 font-mono text-lg font-bold" style={{ color: k.color }}>{k.value}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-1">
          {(['posts', 'calendar', 'analytics'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded px-3 py-1 text-2xs capitalize transition ${
                tab === t
                  ? 'bg-copper/15 font-semibold text-copper'
                  : 'text-text-ghost hover:text-text-dim'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <button className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-2 py-1 text-3xs font-semibold text-copper transition hover:bg-copper/20">
          <Plus size={10} /> New Post
        </button>
      </div>

      {tab === 'posts' && (
        <>
          <div className="mb-3 flex gap-1">
            {(['all', 'draft', 'scheduled', 'published'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded px-2 py-0.5 text-3xs capitalize transition ${
                  filter === f
                    ? 'border border-border-light bg-bg-tertiary text-text-dim'
                    : 'text-text-ghost hover:text-text-dim'
                }`}
              >
                {f} ({(f === 'all' ? posts : posts.filter(p => p.status === f)).length})
              </button>
            ))}
          </div>

          <div className="grid gap-3">
            {filtered.map(p => {
              const statusColor = p.status === 'published' ? '#5A9E68' : p.status === 'scheduled' ? '#8F84B8' : '#5a6170'
              return (
                <div key={p.id} className="rounded-md border border-border bg-bg-secondary p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="rounded px-1.5 py-0.5 text-3xs font-medium capitalize" style={{ color: statusColor, background: `${statusColor}12` }}>
                        {p.status}
                      </span>
                      <span className="rounded bg-blue/10 px-1.5 py-0.5 text-3xs text-blue capitalize">{p.type}</span>
                    </div>
                    <span className="text-3xs text-text-invisible">
                      {p.publishedDate || p.scheduledDate || 'No date'}
                    </span>
                  </div>
                  <div className="whitespace-pre-wrap text-2xs leading-relaxed text-text-secondary" style={{ maxHeight: 80, overflow: 'hidden' }}>
                    {p.content}
                  </div>
                  {p.engagement && (
                    <div className="mt-2 flex gap-4 border-t border-border/50 pt-2 text-3xs text-text-ghost">
                      <span className="flex items-center gap-1"><Eye size={10} /> {p.engagement.views.toLocaleString()}</span>
                      <span className="flex items-center gap-1"><Heart size={10} /> {p.engagement.likes}</span>
                      <span className="flex items-center gap-1"><MessageCircle size={10} /> {p.engagement.comments}</span>
                      <span className="flex items-center gap-1"><Repeat2 size={10} /> {p.engagement.reposts}</span>
                    </div>
                  )}
                  <div className="mt-2 flex gap-1">
                    {p.status === 'draft' && (
                      <button className="rounded border border-copper/20 bg-copper/10 px-2 py-0.5 text-3xs text-copper">Schedule</button>
                    )}
                    {p.status === 'scheduled' && (
                      <button className="rounded border border-success/20 bg-success/10 px-2 py-0.5 text-3xs text-success">Publish Now</button>
                    )}
                    <button className="rounded border border-border px-2 py-0.5 text-3xs text-text-ghost">Edit</button>
                  </div>
                </div>
              )
            })}
          </div>
        </>
      )}

      {tab === 'calendar' && (
        <div>
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Content Calendar
          </div>
          <div className="rounded-md border border-border bg-bg-secondary">
            <div className="grid border-b border-border bg-bg-primary px-3 py-1.5" style={{ gridTemplateColumns: '2fr 1fr 80px' }}>
              {['Topic', 'Frequency', 'Next'].map(h => (
                <div key={h} className="text-[7px] font-semibold uppercase tracking-wider text-text-invisible">{h}</div>
              ))}
            </div>
            {CONTENT_IDEAS.map((idea, i) => (
              <div key={i} className="grid border-b border-border/30 px-3 py-2 transition hover:bg-bg-tertiary" style={{ gridTemplateColumns: '2fr 1fr 80px' }}>
                <span className="text-2xs text-text-secondary">{idea.topic}</span>
                <span className="text-2xs text-text-ghost">{idea.frequency}</span>
                <span className="font-mono text-2xs text-text-invisible">{idea.next}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'analytics' && (
        <div>
          <div className="mb-3 text-[7px] font-semibold uppercase tracking-wider text-text-ghost">
            Post Performance
          </div>
          {posts.filter(p => p.engagement).map(p => (
            <div key={p.id} className="mb-2 rounded-md border border-border bg-bg-secondary p-3">
              <div className="mb-1 text-2xs text-text-secondary" style={{ maxHeight: 30, overflow: 'hidden' }}>
                {p.content.split('\n')[0]}
              </div>
              <div className="flex gap-4">
                {[
                  { label: 'Views', value: p.engagement!.views, max: 5000, color: '#4A90D9' },
                  { label: 'Likes', value: p.engagement!.likes, max: 100, color: '#C45650' },
                  { label: 'Comments', value: p.engagement!.comments, max: 20, color: '#5A9E68' },
                  { label: 'Reposts', value: p.engagement!.reposts, max: 15, color: '#C17F4E' },
                ].map((m, i) => (
                  <div key={i} className="flex-1">
                    <div className="flex items-center justify-between text-3xs">
                      <span className="text-text-invisible">{m.label}</span>
                      <span className="font-mono" style={{ color: m.color }}>{m.value}</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-bg-primary">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, (m.value / m.max) * 100)}%`, background: m.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
