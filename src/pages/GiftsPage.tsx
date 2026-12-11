import { useState } from 'react'
import { Check, Coins, Gift as GiftIcon, X } from 'lucide-react'
import type { TranslationKeys } from '../i18n/translations'
import { orderGift } from '../services/giftService'
import type { GiftItem, GoogleProfile } from '../types/models'

export function GiftsPage({
  gifts,
  coins,
  user,
  t,
  onCoinsChange,
}: {
  gifts: GiftItem[]
  coins: number
  user: GoogleProfile
  t: TranslationKeys
  onCoinsChange: (nextCoins: number) => void
}) {
  const [selectedGift, setSelectedGift] = useState<GiftItem | null>(null)
  const [phone, setPhone] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const firstName = user.name.split(' ')[0] || 'L'

  const handleSubmitOrder = async () => {
    if (!selectedGift || submitting) return
    setSubmitting(true)
    setError('')
    try {
      const res = await orderGift(selectedGift.id, phone)
      onCoinsChange(res.coins)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Buyurtma yuborilmadi')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page market-page">
      <header className="topbar">
        <div className="mini-logo">LEMO</div>
        <div className="top-actions">
          <span className="coin-button">
            <Coins size={17} />
            <b>{coins}</b>
          </span>
          {user.picture ? (
            <img className="avatar-image" src={user.picture} alt={firstName} />
          ) : (
            <div className="avatar">{firstName[0]?.toUpperCase()}</div>
          )}
        </div>
      </header>

      <div className="page-heading">
        <div>
          <span className="eyebrow">{t.giftsTag}</span>
          <h1>{t.giftsTitle}</h1>
        </div>
      </div>

      <div className="market-balance">
        <span>{t.giftsBalance}</span>
        <b>
          <Coins size={18} /> {coins} coin
        </b>
      </div>

      {/* Rectangular cards: image + name + coin price + "Berish" button (no extra description) */}
      <div className="gift-grid">
        {gifts.map((gift, index) => {
          const canAfford = coins >= gift.coins
          const tones = ['peach', 'mint', 'cream', 'blue']
          const tone = tones[index % tones.length]
          return (
            <article className="gift-card" key={gift.id}>
              <div className={`gift-image ${tone}`}>
                {gift.imageUrl ? (
                  <img src={gift.imageUrl} alt={gift.name} />
                ) : (
                  <GiftIcon size={52} strokeWidth={1.2} />
                )}
              </div>
              <h3>{gift.name}</h3>
              <div className="gift-bottom">
                <span>
                  <Coins size={14} /> {gift.coins}
                </span>
                <button
                  type="button"
                  disabled={!canAfford}
                  title={canAfford ? t.giftsGiveBtn : t.giftsNotEnough}
                  onClick={() => {
                    setSelectedGift(gift)
                    setPhone('')
                    setSent(false)
                    setError('')
                  }}
                >
                  {t.giftsGiveBtn}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {selectedGift && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => event.target === event.currentTarget && setSelectedGift(null)}
        >
          <section className="market-order-modal">
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelectedGift(null)}
              aria-label="Yopish"
            >
              <X size={18} />
            </button>

            {sent ? (
              <>
                <div className="success-icon">
                  <Check size={30} />
                </div>
                <h2>{t.giftsSuccessTitle}</h2>
                <p>{t.giftsSuccessDesc}</p>
              </>
            ) : (
              <>
                <span className="eyebrow">
                  {selectedGift.name} • {selectedGift.coins} coin
                </span>
                <h2>{t.giftsPhoneTitle}</h2>
                <p>{t.giftsPhoneDesc}</p>
                {error && <div className="admin-error">{error}</div>}
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder={t.giftsPhonePlaceholder}
                />
                <button
                  type="button"
                  className="primary-button"
                  disabled={submitting || phone.trim().length < 7}
                  onClick={() => void handleSubmitOrder()}
                >
                  {t.giftsSendBtn}
                </button>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  )
}
