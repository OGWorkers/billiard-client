/** GET /users/me/application-unread */
export type OrganizerTournamentUnread = {
  tournamentId: number;
  unreadCount: number;
};

export type ApplicationUnreadSummary = {
  myApplicationsUnread: number;
  managerInvitationsUnread: number;
  organizer: OrganizerTournamentUnread[];
};

export type ApplicationUnreadMarkSeenPayload =
  | { scope: "my_applications" }
  | { scope: "tournament_applications"; tournamentId: number }
  | { scope: "manager_invitations" };
