import { useState } from 'react'
import FormField from '../../../components/FormField/FormField.jsx'
import Input from '../../../components/Input/Input.jsx'
import Select from '../../../components/Select/Select.jsx'
import Textarea from '../../../components/Textarea/Textarea.jsx'
import Checkbox from '../../../components/Checkbox/Checkbox.jsx'
import PasswordInput from '../../../components/PasswordInput/PasswordInput.jsx'
import { BILLING_CYCLES } from '../../../config/subscriptions.js'
import { toFormValues, toPayload, validate } from '../subscriptionForm.js'
import styles from './SubscriptionForm.module.css'

function passwordHint(vaultLocked, hasStoredPassword) {
  if (vaultLocked) return 'Unlock the vault on the Passwords page to store a password with this entry.'
  if (hasStoredPassword) return 'A password is stored in the vault. Leave blank to keep it.'
  return 'Optional. Saved to the encrypted vault and linked to this entry.'
}

export default function SubscriptionForm({
  id,
  subscription,
  onSubmit,
  disabled = false,
  vaultLocked = true,
  hasStoredPassword = false,
}) {
  const [values, setValues] = useState(() => toFormValues(subscription))
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})

  function handleChange(event) {
    const { name, value, type, checked } = event.target
    setValues((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
    if (errors[name]) setErrors((current) => ({ ...current, [name]: undefined }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length === 0) onSubmit(toPayload(values), { password: vaultLocked ? '' : password })
  }

  return (
    <form id={id} className={styles.form} onSubmit={handleSubmit} noValidate>
      <fieldset className={styles.fieldset} disabled={disabled}>
        <div className={styles.grid}>
          <FormField label="Company / service" htmlFor="company_name" required error={errors.company_name}>
            <Input
              id="company_name"
              name="company_name"
              value={values.company_name}
              onChange={handleChange}
              invalid={Boolean(errors.company_name)}
              placeholder="Netflix"
              autoFocus
            />
          </FormField>

          <FormField label="Category" htmlFor="category">
            <Input id="category" name="category" value={values.category} onChange={handleChange} placeholder="Streaming" />
          </FormField>

          <div className={styles.full}>
            <Checkbox
              name="is_free"
              label="Free account (no recurring cost, just a login to remember)"
              checked={values.is_free}
              onChange={handleChange}
            />
          </div>

          {!values.is_free && (
            <>
              <FormField label="Cost" htmlFor="cost" required error={errors.cost}>
                <Input
                  id="cost"
                  name="cost"
                  type="number"
                  inputMode="decimal"
                  min="0"
                  step="0.01"
                  value={values.cost}
                  onChange={handleChange}
                  invalid={Boolean(errors.cost)}
                  placeholder="0.00"
                />
              </FormField>

              <div className={styles.pair}>
                <FormField label="Currency" htmlFor="currency" error={errors.currency}>
                  <Input
                    id="currency"
                    name="currency"
                    value={values.currency}
                    onChange={handleChange}
                    invalid={Boolean(errors.currency)}
                    maxLength={3}
                  />
                </FormField>
                <FormField label="Billing cycle" htmlFor="billing_cycle">
                  <Select
                    id="billing_cycle"
                    name="billing_cycle"
                    value={values.billing_cycle}
                    onChange={handleChange}
                    options={BILLING_CYCLES}
                  />
                </FormField>
              </div>
            </>
          )}

          <FormField label={values.is_free ? 'Signed up' : 'Start date'} htmlFor="start_date">
            <Input id="start_date" name="start_date" type="date" value={values.start_date} onChange={handleChange} />
          </FormField>

          {!values.is_free && (
            <>
              <FormField label="Next billing date" htmlFor="next_billing_date">
                <Input
                  id="next_billing_date"
                  name="next_billing_date"
                  type="date"
                  value={values.next_billing_date}
                  onChange={handleChange}
                />
              </FormField>

              <FormField label="Payment method" htmlFor="payment_method">
                <Input
                  id="payment_method"
                  name="payment_method"
                  value={values.payment_method}
                  onChange={handleChange}
                  placeholder="Visa ending 1234"
                />
              </FormField>
            </>
          )}

          <FormField label="Website" htmlFor="website_url">
            <Input
              id="website_url"
              name="website_url"
              type="url"
              value={values.website_url}
              onChange={handleChange}
              placeholder="https://"
            />
          </FormField>

          <FormField label="Username" htmlFor="username">
            <Input id="username" name="username" value={values.username} onChange={handleChange} autoComplete="off" />
          </FormField>

          <FormField label="Email" htmlFor="email">
            <Input id="email" name="email" type="email" value={values.email} onChange={handleChange} autoComplete="off" />
          </FormField>

          <FormField label="Password" htmlFor="password" hint={passwordHint(vaultLocked, hasStoredPassword)}>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={vaultLocked ? 'Vault locked' : hasStoredPassword ? '••••••••' : ''}
              disabled={vaultLocked}
            />
          </FormField>

          <div className={styles.full}>
            <FormField label="Description" htmlFor="description">
              <Textarea id="description" name="description" value={values.description} onChange={handleChange} rows={2} />
            </FormField>
          </div>

          <div className={styles.full}>
            <FormField label="Notes" htmlFor="notes">
              <Textarea id="notes" name="notes" value={values.notes} onChange={handleChange} rows={2} />
            </FormField>
          </div>

          <div className={styles.full}>
            <Checkbox name="is_active" label="Active" checked={values.is_active} onChange={handleChange} />
          </div>
        </div>
      </fieldset>
    </form>
  )
}
