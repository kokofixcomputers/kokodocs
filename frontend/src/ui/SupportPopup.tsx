import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '../auth'
import { Modal } from './Modal'

const KEY = 'popupDismissed'
const DONATE = 'https://donate.stripe.com/00w4gB1NbdI60afcKPgMw00'
const seen = () => { try { return !!localStorage.getItem(KEY) } catch { return true } }   // if it can't be remembered, don't nag

/** A one-time note asking for support. Only on the home page / your documents, so it never lands on top of writing.
 *  Closing it any way (or choosing to donate) remembers that in this browser. */
export function SupportPopup() {
  const { pathname } = useLocation()
  const { loading, zkLocked } = useAuth()
  const [open, setOpen] = useState(false)
  const here = pathname === '/' && !loading && !zkLocked
  useEffect(() => {
    if (!here || seen()) return
    const t = window.setTimeout(() => setOpen(true), 4000)
    return () => window.clearTimeout(t)
  }, [here])
  if (!open || !here || seen()) return null
  const close = () => { try { localStorage.setItem(KEY, '1') } catch { /* ignore */ } setOpen(false) }
  return (
    <Modal title="Support KokoDocs" onClose={close} width={440}>
      <div className="share-body support-pop">
        <p>Hi! KokoDocs is built and looked after by just one developer.</p>
        <p>If it's useful to you, please consider supporting it. Any amount is appreciated, and it helps keep the project going. Thank you!</p>
        <div className="support-actions">
          <button type="button" className="btn btn-pill btn-ghost" onClick={close}>Maybe later</button>
          <a className="btn btn-pill btn-primary" href={DONATE} target="_blank" rel="noopener noreferrer" onClick={close}><Heart size={16} />Support KokoDocs</a>
        </div>
      </div>
    </Modal>
  )
}
