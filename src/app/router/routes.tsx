import { isRouteErrorResponse, Link, useRouteError, type RouteObject } from "react-router";

import { RootLayout } from "@/app/layout/RootLayout";
import { CatalogPage } from "@/pages/catalog/ui/CatalogPage";
import { NotFoundPage } from "@/pages/not-found/ui/NotFoundPage";
import { PatternDetailPage } from "@/pages/pattern-detail/ui/PatternDetailPage";
import { RoadmapPage } from "@/pages/roadmap/ui/RoadmapPage";
import { ComparisonPage } from "@/pages/ui-comparison/ui/ComparisonPage";
import { useMessages } from "@/shared/i18n/messages";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

function RouteErrorPage() {
  const error = useRouteError();
  const messages = useMessages();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : messages.error.unknown;

  return (
    <div role="alert" className="mx-auto max-w-page px-4 py-24 sm:px-6">
      <h1 className="text-title font-medium">{messages.error.title}</h1>
      <p className="mt-3 text-caption text-graphite">{message}</p>
      <Link to="/" className={`mt-6 inline-block text-caption ${textLinkClassName}`}>
        {messages.error.home}
      </Link>
    </div>
  );
}

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <RootLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      {
        index: true,
        lazy: async () => ({
          Component: (await import("@/pages/game/ui/GameHomePage")).GameHomePage,
        }),
      },
      { path: "patterns", element: <CatalogPage /> },
      { path: "patterns/:slug", element: <PatternDetailPage /> },
      { path: "concepts/:slug", element: <PatternDetailPage /> },
      {
        path: "guides",
        lazy: async () => ({
          Component: (await import("@/pages/guides/ui/GuidesPage")).GuidesPage,
        }),
      },
      {
        path: "guides/sneaker-checkout",
        lazy: async () => ({
          Component: (await import("@/pages/shoe-size-guide/ui/ShoeSizeGuidePage"))
            .ShoeSizeGuidePage,
        }),
      },
      {
        path: "guides/hotel-booking",
        lazy: async () => ({
          Component: (await import("@/pages/date-input-guide/ui/DateInputGuidePage"))
            .DateInputGuidePage,
        }),
      },
      {
        path: "guides/send-money",
        lazy: async () => ({
          Component: (await import("@/pages/transfer-guide/ui/TransferGuidePage"))
            .TransferGuidePage,
        }),
      },
      {
        path: "guides/promo-mail-cleanup",
        lazy: async () => ({
          Component: (
            await import("@/pages/delete-confirmation-guide/ui/DeleteConfirmationGuidePage")
          ).DeleteConfirmationGuidePage,
        }),
      },
      {
        path: "guides/keyboard-search",
        lazy: async () => ({
          Component: (await import("@/pages/list-loading-guide/ui/ListLoadingGuidePage"))
            .ListLoadingGuidePage,
        }),
      },
      {
        path: "guides/running-club-signup",
        lazy: async () => ({
          Component: (await import("@/pages/signup-guide/ui/SignupGuidePage")).SignupGuidePage,
        }),
      },
      {
        path: "guides/library-notifications",
        lazy: async () => ({
          Component: (
            await import("@/pages/notification-settings-guide/ui/NotificationSettingsGuidePage")
          ).NotificationSettingsGuidePage,
        }),
      },
      {
        path: "guides/studio-search",
        lazy: async () => ({
          Component: (await import("@/pages/room-search-guide/ui/RoomSearchGuidePage"))
            .RoomSearchGuidePage,
        }),
      },
      {
        path: "guides/sell-used-item",
        lazy: async () => ({
          Component: (await import("@/pages/photo-upload-guide/ui/PhotoUploadGuidePage"))
            .PhotoUploadGuidePage,
        }),
      },
      {
        path: "guides/sign-in-code",
        lazy: async () => ({
          Component: (await import("@/pages/sign-in-code-guide/ui/SignInCodeGuidePage"))
            .SignInCodeGuidePage,
        }),
      },
      {
        path: "guides/playlist-order",
        lazy: async () => ({
          Component: (await import("@/pages/playlist-order-guide/ui/PlaylistOrderGuidePage"))
            .PlaylistOrderGuidePage,
        }),
      },
      {
        path: "guides/budget-app-start",
        lazy: async () => ({
          Component: (await import("@/pages/onboarding-guide/ui/OnboardingGuidePage"))
            .OnboardingGuidePage,
        }),
      },
      {
        path: "game",
        lazy: async () => ({
          Component: (await import("@/pages/game/ui/GameHomePage")).GameHomePage,
        }),
      },
      {
        path: "game/play",
        lazy: async () => ({
          Component: (await import("@/pages/game/ui/GamePlayPage")).GamePlayPage,
        }),
      },
      {
        path: "game/collection",
        lazy: async () => ({
          Component: (await import("@/pages/game/ui/GameCollectionPage")).GameCollectionPage,
        }),
      },
      {
        path: "game/review",
        lazy: async () => ({
          Component: (await import("@/pages/game/ui/GameReviewPage")).GameReviewPage,
        }),
      },
      { path: "roadmap", element: <RoadmapPage /> },
      { path: "compare", element: <ComparisonPage /> },
      { path: "compare/:slug", element: <ComparisonPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
