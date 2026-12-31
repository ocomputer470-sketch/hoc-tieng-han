import { useRef, useState, type FormEvent } from 'react'
import { useStrings } from '../i18n/useStrings'
import { useProgress } from '../progress/ProgressContext'
import { accountEnabled, loadAccount, signIn, signOut, useAccount, type SignInError } from './account'
import { NAME_PATTERN } from './username'

/** Nút ở góc trên: chưa đăng nhập thì là Đăng nhập, đăng nhập rồi thì là tên, bấm vào có nút Đăng xuất. */
export function Account() {
  const { s } = useStrings()
  const { phase, user, sync } = useAccount()
  const dialog = useRef<HTMLDialogElement>(null)
  if (!accountEnabled) return null

  const open = () => {
    void loadAccount()
    dialog.current?.showModal()
  }
  const close = () => dialog.current?.close()

  return (
    <>
      <button type="button" className="account-button" aria-haspopup="dialog" title={user ? `${s.account}: ${user.name}` : undefined} onClick={open}>
        {user ? user.name || s.account : s.signIn}
      </button>
      {/* Chặn phím lọt ra ngoài thành câu trả lời trắc nghiệm hay phím tập gõ. */}
      <dialog ref={dialog} className="themes account-dialog" aria-labelledby="account-title" onKeyDown={(e) => e.stopPropagation()} onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="themes-body">
          {user ? (
            <>
              <h2 id="account-title" className="account-name">{user.name || s.account}</h2>
              <p role="status">{s.syncStatus[sync]}</p>
              <button type="button" className="btn" disabled={phase !== 'ready'} onClick={() => void signOut().then(close)}>{s.signOut}</button>
              <p className="fine">{sync === 'synced' ? s.signOutNote : s.signOutPending}</p>
            </>
          ) : (
            <SignInForm onDone={close} />
          )}
          <button type="button" className="btn ghost" onClick={close}>{s.done}</button>
        </div>
      </dialog>
    </>
  )
}

function SignInForm({ onDone }: { onDone: () => void }) {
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
    const error = await signIn(name, password, { create: creating, carry })
    setMessage(error)
    setBusy(false)
    if (!error) onDone()
  }

  return (
    <>
      <h2 id="account-title">{creating ? s.signUp : s.signIn}</h2>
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
        {hasProgress && (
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
