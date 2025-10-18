export type UserRole = "admin" | "participant" | "viewer"

export interface Permission {
  canMute: boolean
  canRemoveParticipants: boolean
  canEndMeeting: boolean
  canShareScreen: boolean
  canChat: boolean
  canRecord: boolean
}

export const ROLE_PERMISSIONS: Record<UserRole, Permission> = {
  admin: {
    canMute: true,
    canRemoveParticipants: true,
    canEndMeeting: true,
    canShareScreen: true,
    canChat: true,
    canRecord: true,
  },
  participant: {
    canMute: true,
    canRemoveParticipants: false,
    canEndMeeting: false,
    canShareScreen: true,
    canChat: true,
    canRecord: false,
  },
  viewer: {
    canMute: false,
    canRemoveParticipants: false,
    canEndMeeting: false,
    canShareScreen: false,
    canChat: false,
    canRecord: false,
  },
}

export function getPermissions(role: UserRole): Permission {
  return ROLE_PERMISSIONS[role]
}

export function hasPermission(role: UserRole, permission: keyof Permission): boolean {
  return getPermissions(role)[permission]
}
