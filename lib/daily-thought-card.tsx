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
          borderRadius: '34px',
          border: '4px solid #D4A037',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #FFFFFF 0%, #F4F7FB 47%, #1C4B7E 63%, #06264E 100%)',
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
              <div style={{ display: 'flex', fontSize: '36px', fontWeight: 700, color: '#0A2E5C' }}>
                <span>LearnWith</span>
                <span style={{ color: '#C8922B' }}>Sulav</span>
              </div>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#475569' }}>
                LearnWithSulav.com
              </div>
            </div>
          </div>

          <div
            style={{
              marginTop: '28px',
              fontSize: '46px',
              fontWeight: 700,
              letterSpacing: '2px',
              color: '#0A2E5C',
            }}
          >
            THOUGHT OF THE DAY
          </div>

          <div
            style={{
              marginTop: '14px',
              width: '320px',
              height: '6px',
              borderRadius: '99px',
              background: 'linear-gradient(90deg, #0A4F8A 0%, #D4A037 50%, #F15A24 100%)',
            }}
          />

          <div
            style={{
              marginTop: '34px',
              fontSize: '32px',
              fontWeight: 700,
              lineHeight: 1.45,
              color: '#0F294A',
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
          <div style={{ flex: 1, height: '2px', background: '#0A2E5C', opacity: 0.45 }} />
          <div style={{ fontSize: '28px', color: '#0A2E5C', fontWeight: 700 }}>★</div>
          <div style={{ flex: 1, height: '2px', background: '#0A2E5C', opacity: 0.45 }} />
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
              borderTop: '1px solid rgba(212,160,55,0.45)',
              paddingTop: '18px',
            }}
          >
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#E2E8F0',
                fontFamily: '"Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif',
              }}
            >
              {`${bsFormattedNe} · sulavs.com.np`}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ fontSize: '20px', fontWeight: 700, color: '#FDE68A' }}>
                Sulav Sapkota
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={founderSrc}
                width={64}
                height={64}
                alt="Sulav Sapkota"
                style={{
                  borderRadius: '999px',
                  objectFit: 'cover',
                  border: '2px solid #D4A037',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
