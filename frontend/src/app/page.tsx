"use client";

import React from "react";
import { SaasStoreProvider, useSaasStore } from "@/context/saas-store";
import { AppShell } from "@/components/AppShell";
import { DashboardView } from "@/components/DashboardView";
import { ContactsView } from "@/components/ContactsView";
import { CampaignsView } from "@/components/CampaignsView";
import { InboxView } from "@/components/InboxView";
import { TemplatesView } from "@/components/TemplatesView";
import { AnalyticsReportsView } from "@/components/AnalyticsReportsView";
import {
  ConnectionsView,
  SettingsView,
} from "@/components/ConnectionsSettingsView";
import { ImportStudentsModal } from "@/components/ImportStudentsModal";
import { CreateCampaignModal } from "@/components/CreateCampaignModal";

function SaasRouter() {
  const {
    activeNav,
    isCreateCampaignOpen,
    campaignPrefillTemplate,
    campaignPrefillStudents,
  } = useSaasStore();

  return (
    <AppShell>
      {activeNav === "dashboard" && <DashboardView />}
      {activeNav === "contacts" && <ContactsView />}
      {activeNav === "campaigns" && <CampaignsView />}
      {activeNav === "inbox" && <InboxView />}
      {activeNav === "templates" && <TemplatesView />}
      {activeNav === "analytics" && <AnalyticsReportsView />}
      {activeNav === "connections" && <ConnectionsView />}
      {activeNav === "settings" && <SettingsView />}
      <ImportStudentsModal />
      {isCreateCampaignOpen && (
        <CreateCampaignModal
          key={`${campaignPrefillTemplate?.id ?? "none"}-${campaignPrefillStudents?.length ?? 0}`}
        />
      )}
    </AppShell>
  );
}

export default function Home() {
  return (
    <SaasStoreProvider>
      <SaasRouter />
    </SaasStoreProvider>
  );
}
