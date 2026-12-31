import { useRef, useState, type FormEvent } from 'react'
import { useStrings } from '../i18n/useStrings'
import { useProgress } from '../progress/ProgressContext'
import { accountEnabled, loadAccount, signIn, signOut, signUp, useAccount, type SignInError } from './account'
import { NAME_PATTERN } from './username'

/** Dòng nhỏ ở trang chính: chưa đăng nhập thì mời, đã đăng nhập thì cho biết tiến độ đã khớp chưa. */
export function Account() {
  const { s } = useStrings()
  const { user, sync } = useAccount()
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
              <p className="account-name">{user.name}</p>
              <p>{s.syncStatus[sync]}</p>
              <button type="button" className="btn ghost" onClick={() => void signOut()}>{s.signOut}</button>
              <p className="fine">{s.signOutNote}</p>
            </>
          ) : (
            <SignInForm />
          )}
          <button type="button" className="btn ghost" onClick={close}>{s.done}</button>
        </div>
      </dialog>
    </div>
  )
}

function SignInForm() {
  const { s } = useStrings()
  const { phase } = useAccount()
  const { data } = useProgress()
  const hasProgress = data.seen.length + data.answers.length + data.writings.length > 0
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [carry, setCarry] = useState(true)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<SignInError | null>(null)
  const waiting = busy || phase === 'idle' || phase === 'loading'

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMessage(null)
    setMessage(await (creating ? signUp(name, password, carry) : signIn(name, password)))
    setBusy(false)
  }

  return (
    <>
      <p>{s.syncHow}</p>
      <form className="sign-in" onSubmit={submit}>
        <label>
          {creating ? s.newUserName : s.userName}
          <input type="text" name="username" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} required pattern={NAME_PATTERN} title={s.signInErrors.name} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>
          {creating ? s.newPassword : s.password}
          <input type="password" name="password" autoComplete={creating ? 'new-password' : 'current-password'} required minLength={creating ? 6 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {creating && hasProgress && (
          <label className="check">
            <input type="checkbox" checked={carry} onChange={(e) => setCarry(e.target.checked)} />
            {s.carry}
          </label>
        )}
        {creating && <p className="fine">{s.noReset}</p>}
        {phase === 'broken' && <p className="notice" role="alert">{s.signInErrors.network}</p>}
        {message && <p className="notice" role="alert">{s.signInErrors[message]}</p>}
        <button type="submit" className="btn" disabled={waiting || phase === 'broken'}>{waiting ? s.loading : creating ? s.signUp : s.signIn}</button>
      </form>
      <button type="button" className="link" onClick={() => { setCreating(!creating); setMessage(null) }}>{creating ? s.haveAccount : s.noAccount}</button>
      <p className="fine">{s.syncPrivacy}</p>
    </>
  )
}
