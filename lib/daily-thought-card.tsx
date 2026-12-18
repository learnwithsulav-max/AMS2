import React from 'react';
import type { ThoughtQuote } from './thought-of-the-day';

export function DailyThoughtCardElement({
  quote,
  bsFormattedNe,
  logoSrc,
  founderSrc,
}: {
  quote: ThoughtQuote;
  bsFormattedNe: string;
  logoSrc: string;
  founderSrc: string;
}) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        padding: '48px',
        background: 'linear-gradient(135deg, #0B4F8A 0%, #083C6A 100%)',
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
          borderRadius: '34px',
          border: '4px solid #0B4F8A',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F8FC 47%, #0B4F8A 63%, #083C6A 100%)',
        }}
      >
        {/* Upper Light Section (Brand + English Quote) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '44px 64px 28px',
            textAlign: 'center',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={76} height={76} alt="LearnWithSulav" style={{ objectFit: 'contain' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', fontSize: '36px', fontWeight: 700, color: '#0B4F8A' }}>
                <span>LearnWith</span>
                <span style={{ color: '#E8590C' }}>Sulav</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#1B2A3A' }}>
                Sulavs.com.np
              </div>
              <div style={{ fontSize: '15px', fontWeight: 600, color: '#475569', marginTop: '2px' }}>
                info@sulavs.com.np · WhatsApp: +977 9857053594
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '28px',
              fontSize: '46px',
              fontWeight: 700,
              letterSpacing: '2px',
              color: '#0B4F8A',
            }}
          >
            THOUGHT OF THE DAY
          </div>

          <svg width="340" height="24" viewBox="0 0 260 22" style={{ marginTop: '12px' }}>
            <path
              d="M6 12 C 65 2, 115 22, 175 10 C 205 4, 235 8, 254 12"
              fill="none"
              stroke="#0B4F8A"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d="M20 15 C 85 20, 140 2, 210 14 C 228 17, 242 13, 250 10"
              fill="none"
              stroke="#E8590C"
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </svg>

          <div
            style={{
              marginTop: '34px',
              fontSize: '32px',
              fontWeight: 700,
              lineHeight: 1.45,
              color: '#1B2A3A',
            }}
          >
            {`“${quote.en}” - ${quote.enAuthor}`}
          </div>
        </div>

        {/* Middle Star Divider */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 80px',
            gap: '20px',
          }}
        >
          <div style={{ flex: 1, height: '2px', background: '#0B4F8A', opacity: 0.45 }} />
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" fill="#0B4F8A" />
          </svg>
          <div style={{ flex: 1, height: '2px', background: '#0B4F8A', opacity: 0.45 }} />
        </div>

        {/* Lower Navy Section (Nepali Quote + Founder) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '28px 64px 34px',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: '34px',
              fontWeight: 700,
              lineHeight: 1.6,
              color: '#FFFFFF',
              fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
            }}
          >
            {`“${quote.ne}” - ${quote.neAuthor}।`}
          </div>

          <div
            style={{
              marginTop: '34px',
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid rgba(255,255,255,0.25)',
              paddingTop: '18px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '20px',
                fontWeight: 700,
                color: '#E2E8F0',
                fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
              }}
            >
              <svg width="24" height="30" viewBox="0 0 24 30" aria-hidden="true">
                <polygon points="2,2 22,12 10,14 22,26 2,28" fill="#DC143C" stroke="#003893" strokeWidth="2.2" strokeLinejoin="round" />
              </svg>
              <span>{`${bsFormattedNe} · sulavs.com.np`}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <div style={{ fontSize: '22px', fontWeight: 700, color: '#FFFFFF' }}>
                  Sulav Sapkota
                </div>
                <div style={{ fontSize: '15px', fontWeight: 600, color: '#CBD5E1' }}>
                  Founder, LearnWithSulav
                </div>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={founderSrc}
                width={80}
                height={80}
                alt="Sulav Sapkota"
                style={{
                  borderRadius: '999px',
                  objectFit: 'cover',
                  border: '3px solid #E8590C',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
