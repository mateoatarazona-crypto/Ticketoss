"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";
import { Users } from "lucide-react";

import type { OrganizerPreview } from "@/lib/search";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type OrganizerPillProps = {
  organizer: OrganizerPreview;
  className?: string;
};

export function OrganizerPill({ organizer, className }: OrganizerPillProps) {
  const [following, setFollowing] = React.useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className={cn(
        "flex items-center justify-between gap-4 rounded-full border border-border/70 bg-background/70 px-4 py-3 shadow-sm backdrop-blur",
        className
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-full border border-border/80">
          {organizer.avatarUrl ? (
            <Image
              src={organizer.avatarUrl}
              alt={organizer.name}
              fill
              sizes="48px"
              className="object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-muted text-sm font-medium text-muted-foreground">
              {organizer.name
                .split(" ")
                .map((part) => part[0])
                .join("")
                .slice(0, 2)}
            </span>
          )}
        </div>
        <div className="min-w-0">
          <Link
            href={`/organizer/${organizer.slug}`}
            className="inline-flex items-center gap-2 text-sm font-semibold leading-tight text-foreground hover:text-primary"
          >
            {organizer.name}
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              {organizer.events} events
            </Badge>
          </Link>
          <p className="truncate text-xs text-muted-foreground">
            {organizer.tagline ?? "Organizer"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Users className="size-4" aria-hidden="true" />
        <span className="hidden sm:inline">{organizer.followers.toLocaleString()} followers</span>
      </div>
      <Button
        type="button"
        size="sm"
        variant={following ? "secondary" : "outline"}
        aria-pressed={following}
        onClick={() => setFollowing((value) => !value)}
      >
        {following ? "Following" : "Follow"}
      </Button>
    </motion.div>
  );
}
