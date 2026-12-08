import React from 'react';
import type { BlogPost } from './blog';

export function BlogPosterElement({
  post,
  lang,
  logoSrc,
  founderSrc,
}: {
  post: BlogPost;
  lang: 'en' | 'ne';
  logoSrc: string;
  founderSrc: string;
}) {
  const c = post[lang];
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '42px',
        background: 'linear-gradient(135deg, #072448 0%, #0A4F8A 55%, #061D3B 100%)',
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          borderRadius: '28px',
          border: '3px solid #D4A037',
          background: '#FFFFFF',
          overflow: 'hidden',
        }}
      >
        {/* Top Brand & Category Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#0A4F8A',
            padding: '24px 36px',
            borderBottom: '6px solid #F15A24',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoSrc}
              width={56}
              height={56}
              alt="Learn With Sulav"
              style={{ borderRadius: '10px', background: '#FFFFFF', padding: '4px', objectFit: 'contain' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '26px', fontWeight: 700, color: '#FFFFFF' }}>
                Learn With Sulav
              </div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#FDE68A' }}>
                sulavs.com.np/blog
              </div>
            </div>
          </div>

          <div
            style={{
              background: '#F15A24',
              color: '#FFFFFF',
              fontSize: '18px',
              fontWeight: 700,
              padding: '8px 20px',
              borderRadius: '999px',
            }}
          >
            {post.category}
          </div>
        </div>

        {/* Middle Editorial Body */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '32px 44px',
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              fontSize: '18px',
              fontWeight: 700,
              color: '#F15A24',
              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
            }}
          >
            {`${post.nepaliDate} · ${post.date}`}
          </div>

          <div
            style={{
              marginTop: '14px',
              fontSize: lang === 'ne' ? '38px' : '36px',
              fontWeight: 700,
              lineHeight: 1.3,
              color: '#0A4F8A',
              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
            }}
          >
            {c.headline}
          </div>

          <div
            style={{
              marginTop: '18px',
              fontSize: '22px',
              fontWeight: 700,
              lineHeight: 1.5,
              color: '#2D3748',
              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
            }}
          >
            {c.excerpt}
          </div>

          <div
            style={{
              marginTop: '24px',
              display: 'flex',
              flexDirection: 'column',
              background: '#ECFDF5',
              borderLeft: '6px solid #059669',
              borderRadius: '12px',
              padding: '16px 22px',
            }}
          >
            <div style={{ fontSize: '15px', fontWeight: 700, color: '#065F46' }}>
              {lang === 'ne' ? "आजको कार्य सुझाव (Action Tip)" : "TODAY'S ACTION TIP"}
            </div>
            <div
              style={{
                marginTop: '6px',
                fontSize: '20px',
                fontWeight: 700,
                lineHeight: 1.45,
                color: '#064E3B',
                fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
              }}
            >
              {c.actionTip}
            </div>
          </div>
        </div>

        {/* Bottom Founder Attribution */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: '#F7FAFC',
            borderTop: '1px solid #E2E8F0',
            padding: '18px 36px',
          }}
        >
          <div style={{ fontSize: '16px', fontWeight: 700, color: '#475569' }}>
            Powered by Learn With Sulav · Independent Insurance Portal
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ fontSize: '18px', fontWeight: 700, color: '#0A4F8A' }}>
              Sulav Sapkota
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={founderSrc}
              width={52}
              height={52}
              alt="Sulav Sapkota"
              style={{
                borderRadius: '999px',
                objectFit: 'cover',
                border: '2px solid #F15A24',
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
