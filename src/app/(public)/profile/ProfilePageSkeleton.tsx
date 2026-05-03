"use client";

import { memo } from "react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

function ProfilePageSkeletonInner() {
  return (
    <section className="player-profile player-profile--skeleton" aria-hidden>
      <div className="profile-header-block__content player-profile__skeleton-header">
        <div className="player-profile__skeleton-avatar" />
        <div className="player-profile__skeleton-main">
          <LoadingSkeleton lines={2} />
          <LoadingSkeleton lines={2} />
        </div>
      </div>

      <div className="player-profile__tabs">
        <div className="player-profile__skeleton-tabs">
          <span className="player-profile__skeleton-tab" />
          <span className="player-profile__skeleton-tab" />
        </div>
      </div>

      <div className="player-profile__layout">
        <div className="player-profile__tournaments-col">
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={7} />
          </div>
        </div>
        <div className="player-profile__summary-col">
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={6} />
          </div>
          <div className="player-profile__skeleton-card">
            <LoadingSkeleton lines={5} />
          </div>
        </div>
      </div>
    </section>
  );
}

export const ProfilePageSkeleton = memo(ProfilePageSkeletonInner);
