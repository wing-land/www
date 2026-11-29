import rawAccounts from './accounts.json'

export const accountIcons = {
  x: { service: 'X', src: '/icons/social/x.svg' },
  instagram: { service: 'Instagram', src: '/icons/social/instagram.svg' },
  vrchat: { service: 'VRChat', src: '/icons/social/vrchat.svg' },
  github: { service: 'GitHub', src: '/icons/social/github.svg' },
  misskey: { service: 'Misskey', src: '/icons/social/misskey.svg' },
} as const

export type AccountIcon = keyof typeof accountIcons
export interface Account {
  icon: AccountIcon
  handle: string
  url: string
}

interface AccountConfig {
  accounts: Record<string, Account>
  home: string[]
  profile: string[]
}

const config = rawAccounts as AccountConfig

export function getAccounts(ids: readonly string[]) {
  return ids.map((id) => {
    const account = config.accounts[id]
    if (!account) throw new Error(`Unknown account ID: ${id}`)
    const icon = accountIcons[account.icon]
    if (!icon) throw new Error(`Unknown account icon: ${account.icon}`)
    return {
      id,
      href: account.url,
      label: account.handle,
      accessibleLabel: `${icon.service}: ${account.handle}`,
      iconSrc: icon.src,
    }
  })
}

export const homeAccounts = getAccounts(config.home)
export const profileAccounts = getAccounts(config.profile)
