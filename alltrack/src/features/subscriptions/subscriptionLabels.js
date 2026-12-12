// Human-readable labels that tell two rows for the same company apart.

export function accountIdentifier(subscription) {
  return subscription.email || subscription.username || null
}

// "Google · first@gmail.com" for dropdowns and lists.
export function subscriptionLabel(subscription) {
  const account = accountIdentifier(subscription)
  const base = account ? `${subscription.company_name} · ${account}` : subscription.company_name
  return subscription.is_free ? `${base} (free)` : base
}

// "Google (first@gmail.com)" so the entry also reads well inside KeePassXC.
export function vaultEntryTitle(subscription) {
  const account = accountIdentifier(subscription)
  return account ? `${subscription.company_name} (${account})` : subscription.company_name
}
