import { useRef } from 'react'
import { useStrings } from '../i18n/useStrings'
import { accountEnabled, loadAccount, signIn, signOut, useAccount } from './account'

/** Dòng nhỏ ở trang chính: chưa đăng nhập thì mời, đã đăng nhập thì cho biết tiến độ đã khớp chưa. */
export function Account() {
  const { s } = useStrings()
  const { phase, user, sync, signInFailed } = useAccount()
  const dialog = useRef<HTMLDialogElement>(null)
  if (!accountEnabled) return null

  const open = () => {
    void loadAccount()
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  return (
    <div className="account">
      {user && <p role="status">{s.syncStatus[sync]}</p>}
      <button type="button" className="link" aria-haspopup="dialog" onClick={open}>{user ? s.account : s.syncInvite}</button>
      <dialog ref={dialog} className="themes account-dialog" aria-labelledby="account-title" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="themes-body">
          <h2 id="account-title">{user ? s.account : s.syncInvite}</h2>
          {user ? (
            <>
              <p className="email">{user.email}</p>
              <p>{s.syncStatus[sync]}</p>
              <button type="button" className="btn ghost" onClick={() => void signOut()}>{s.signOut}</button>
              <p className="fine">{s.signOutNote}</p>
            </>
          ) : (
            <>
              <p>{s.syncHow}</p>
              <button type="button" className="btn" disabled={phase !== 'ready'} onClick={() => void signIn()}>
                {phase === 'idle' || phase === 'loading' ? s.loading : s.signIn}
              </button>
              {(signInFailed || phase === 'broken') && <p className="notice" role="alert">{phase === 'broken' ? s.syncStatus.offline : s.signInFailed}</p>}
              <p className="fine">{s.syncPrivacy}</p>
            </>
          )}
          <button type="button" className="btn ghost" onClick={close}>{s.done}</button>
        </div>
      </dialog>
    </div>
  )
}
