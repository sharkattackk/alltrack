import { useState } from 'react'
import FormField from '../../../components/FormField/FormField.jsx'
import Input from '../../../components/Input/Input.jsx'
import Textarea from '../../../components/Textarea/Textarea.jsx'
import Select from '../../../components/Select/Select.jsx'
import PasswordInput from '../../../components/PasswordInput/PasswordInput.jsx'
import { subscriptionLabel, vaultEntryTitle } from '../../subscriptions/subscriptionLabels.js'
import styles from './PasswordEntryForm.module.css'

const EMPTY = { title: '', username: '', email: '', url: '', password: '', notes: '', subscription_id: '' }

// Fields copied from a subscription row when the user links one and the field is still blank.
const PREFILL = { url: 'website_url', username: 'username', email: 'email' }

function toFormValues(entry, defaults) {
  const source = entry ?? defaults ?? {}
  const values = { ...EMPTY }
  for (const key of Object.keys(EMPTY)) {
    if (key !== 'password' && source[key] != null) values[key] = source[key]
  }
  values.subscription_id = source.subscription_id != null ? String(source.subscription_id) : ''
  return values
}

function blankToNull(value) {
  const trimmed = value.trim()
  return trimmed === '' ? null : trimmed
}

// `entry` = editing an existing vault entry. `defaults` = prefill for a new one (e.g. from a subscription).
// `subscriptions` = rows to offer in the link dropdown; omit it to keep the link fixed and hidden.
export default function PasswordEntryForm({ id, entry, defaults, subscriptions, onSubmit, disabled = false }) {
  const [values, setValues] = useState(() => toFormValues(entry, defaults))
  const [errors, setErrors] = useState({})
  const isEdit = Boolean(entry)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubscriptionChange(event) {
    const subscriptionId = event.target.value
    const subscription = subscriptions?.find((s) => String(s.id) === subscriptionId)
    setValues((current) => {
      const next = { ...current, subscription_id: subscriptionId }
      if (subscription) {
        if (!next.title) next.title = vaultEntryTitle(subscription)
        for (const [field, source] of Object.entries(PREFILL)) {
          if (!next[field] && subscription[source]) next[field] = subscription[source]
        }
      }
      return next
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    if (!values.title.trim()) nextErrors.title = 'Title is required'
    if (!isEdit && !values.password) nextErrors.password = 'Password is required'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const payload = {
      title: values.title.trim(),
      username: blankToNull(values.username),
      email: blankToNull(values.email),
      url: blankToNull(values.url),
      notes: blankToNull(values.notes),
      subscription_id: values.subscription_id ? Number(values.subscription_id) : null,
    }
    if (values.password) payload.password = values.password
    onSubmit(payload)
  }

  return (
    <form id={id} onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.fieldset} disabled={disabled}>
        <div className={styles.grid}>
          {subscriptions && (
            <div className={styles.full}>
              <FormField
                label="Linked subscription / account"
                htmlFor="entry_subscription"
                hint="Links this password to a row on the Subscriptions & Accounts page."
              >
                <Select
                  id="entry_subscription"
                  name="subscription_id"
                  value={values.subscription_id}
                  onChange={handleSubscriptionChange}
                  placeholder="Not linked"
                  options={subscriptions.map((s) => ({ value: String(s.id), label: subscriptionLabel(s) }))}
                />
              </FormField>
            </div>
          )}

          <div className={styles.full}>
            <FormField label="Title" htmlFor="entry_title" required error={errors.title}>
              <Input
                id="entry_title"
                name="title"
                value={values.title}
                onChange={handleChange}
                invalid={Boolean(errors.title)}
                placeholder="Netflix"
                autoFocus
              />
            </FormField>
          </div>

          <FormField label="Username" htmlFor="entry_username">
            <Input id="entry_username" name="username" value={values.username} onChange={handleChange} autoComplete="off" />
          </FormField>

          <FormField label="Email" htmlFor="entry_email">
            <Input id="entry_email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="off" />
          </FormField>

          <div className={styles.full}>
            <FormField
              label="Password"
              htmlFor="entry_password"
              required={!isEdit}
              error={errors.password}
              hint={isEdit ? 'Leave blank to keep the current password.' : undefined}
            >
              <PasswordInput
                id="entry_password"
                name="password"
                value={values.password}
                onChange={handleChange}
                invalid={Boolean(errors.password)}
              />
            </FormField>
          </div>

          <div className={styles.full}>
            <FormField label="Website" htmlFor="entry_url">
              <Input id="entry_url" name="url" type="url" value={values.url} onChange={handleChange} placeholder="https://" />
            </FormField>
          </div>

          <div className={styles.full}>
            <FormField label="Notes" htmlFor="entry_notes">
              <Textarea id="entry_notes" name="notes" value={values.notes} onChange={handleChange} rows={3} />
            </FormField>
          </div>
        </div>
      </fieldset>
    </form>
  )
}
