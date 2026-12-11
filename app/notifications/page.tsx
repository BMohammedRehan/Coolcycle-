'use client';

import React from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { useApp } from '@/lib/context/AppContext';

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationAsRead, markAllNotificationsAsRead } = useApp();

  return (
    <main className="landing-page min-h-screen flex flex-col">
      <Navbar />
      <div className="mx-auto w-full max-w-4xl flex-1 px-5 pb-16 pt-8 sm:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow"><Bell size={15} /> Updates</div>
            <h1 className="mt-2 text-3xl font-black">Notifications</h1>
            <p className="mt-1 text-sm text-[var(--cool-muted)]">{unreadCount} unread update{unreadCount === 1 ? '' : 's'}</p>
          </div>
          {unreadCount > 0 && (
            <button type="button" className="cool-button cool-button-secondary" onClick={markAllNotificationsAsRead}>
              <CheckCheck size={15} /> Mark all read
            </button>
          )}
        </div>

        {notifications.length > 0 ? (
          <div className="space-y-3">
            {notifications.map((notification) => (
              <article key={notification.id} className={`glass-card p-5 ${notification.read ? 'opacity-70' : 'border-[var(--cool-primary)]/40'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-black">{notification.title}</h2>
                    <p className="mt-1 text-sm text-[var(--cool-muted)]">{notification.message}</p>
                    <time className="mt-2 block text-[11px] font-bold text-[var(--cool-muted)]">{notification.timestamp}</time>
                  </div>
                  {!notification.read && (
                    <button type="button" aria-label={`Mark ${notification.title} as read`} className="icon-button subtle" onClick={() => markNotificationAsRead(notification.id)}>
                      <CheckCheck size={16} />
                    </button>
                  )}
                </div>
                {notification.link && notification.link !== '#' && (
                  <Link href={notification.link} onClick={() => markNotificationAsRead(notification.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-black text-[var(--cool-primary)]">
                    Open <ExternalLink size={13} />
                  </Link>
                )}
              </article>
            ))}
          </div>
        ) : (
          <div className="glass-card p-10 text-center text-[var(--cool-muted)]">No notifications yet.</div>
        )}
      </div>
      <Footer />
    </main>
  );
}
