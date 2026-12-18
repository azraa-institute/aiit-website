import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { MetaPixel } from '@/components/layout/MetaPixel';
import { RouteFallback } from '@/components/layout/RouteFallback';
import { ChunkErrorBoundary, CHUNK_RELOAD_FLAG } from '@/components/layout/ChunkErrorBoundary';
import { AuthProvider } from '@/lib/AuthContext';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { RequireCompleteProfile } from '@/components/auth/RequireCompleteProfile';
import { RequireRole } from '@/components/auth/RequireRole';
import { RequireAffiliate } from '@/components/auth/RequireAffiliate';
import { CookieConsentProvider } from '@/lib/CookieConsentContext';
import { CookieConsent } from '@/components/common/CookieConsent';
import { setPendingReferralSlug } from '@/lib/referralAttribution';
import { QuillProvider } from '@/lib/QuillContext';

/**
 * Fades out and removes the static #splash overlay (defined in index.html)
 * once the first route has actually rendered. It is placed inside <Suspense>
 * so it only mounts after the initial lazy route resolves; on later
 * navigations #splash is already gone and this is a no-op.
 */
function SplashGate() {
  useEffect(() => {
    // This route rendered successfully -- a later chunk-load error deserves
    // its own fresh auto-reload attempt, not to be blocked by one from
    // earlier in the session.
    sessionStorage.removeItem(CHUNK_RELOAD_FLAG);

    const el = document.getElementById('splash');
    if (!el) return;
    let done = false;
    const remove = () => {
      if (done) return;
      done = true;
      el.remove();
    };
    const raf = requestAnimationFrame(() => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        remove();
        return;
      }
      el.addEventListener('transitionend', remove, { once: true });
      el.classList.add('is-out');
      window.setTimeout(remove, 450);
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

const HomePage = lazy(() => import('@/pages/HomePage'));
const AboutPage = lazy(() => import('@/pages/AboutPage'));
const CoursesPage = lazy(() => import('@/pages/CoursesPage'));
const CourseDetailPage = lazy(() => import('@/pages/CourseDetailPage'));
const ResourcesPage = lazy(() => import('@/pages/ResourcesPage'));
const ResourceDetailPage = lazy(() => import('@/pages/ResourceDetailPage'));
const WebinarPage = lazy(() => import('@/pages/WebinarPage'));
const WebinarRegisterPage = lazy(() => import('@/pages/WebinarRegisterPage'));
const WebinarThankYouPage = lazy(() => import('@/pages/WebinarThankYouPage'));
const MbaProgramPage = lazy(() => import('@/pages/MbaProgramPage'));
const FaqsPage = lazy(() => import('@/pages/FaqsPage'));
const ContactPage = lazy(() => import('@/pages/ContactPage'));
const NewsletterConfirmPage = lazy(() => import('@/pages/NewsletterConfirmPage'));
const NewsletterUnsubscribePage = lazy(() => import('@/pages/NewsletterUnsubscribePage'));
const VerifyCertificatePage = lazy(() => import('@/pages/VerifyCertificatePage'));
const VerifyInternshipPage = lazy(() => import('@/pages/VerifyInternshipPage'));
const ShopPage = lazy(() => import('@/pages/ShopPage'));
const ProductDetailPage = lazy(() => import('@/pages/ProductDetailPage'));
const InstructorsPage = lazy(() => import('@/pages/InstructorsPage'));
const WhyJoinPage = lazy(() => import('@/pages/WhyJoinPage'));
const BlueprintPage = lazy(() => import('@/pages/BlueprintPage'));
const AffiliatePage = lazy(() => import('@/pages/AffiliatePage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const AuthCallbackPage = lazy(() => import('@/pages/auth/AuthCallbackPage'));
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'));
const ChangePasswordPage = lazy(() => import('@/pages/auth/ChangePasswordPage'));
const PortalLayout = lazy(() => import('@/pages/portal/PortalLayout'));
const DashboardPage = lazy(() => import('@/pages/portal/DashboardPage'));
const MyCoursesPage = lazy(() => import('@/pages/portal/MyCoursesPage'));
const CourseWorkspacePage = lazy(() => import('@/pages/portal/CourseWorkspacePage'));
const CertificatesPage = lazy(() => import('@/pages/portal/CertificatesPage'));
const AssignmentsPage = lazy(() => import('@/pages/portal/AssignmentsPage'));
const PracticePage = lazy(() => import('@/pages/portal/PracticePage'));
const PortalResourcesPage = lazy(() => import('@/pages/portal/PortalResourcesPage'));
const WebinarsPage = lazy(() => import('@/pages/portal/WebinarsPage'));
const NotificationsPage = lazy(() => import('@/pages/portal/NotificationsPage'));
const ProfilePage = lazy(() => import('@/pages/portal/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/portal/SettingsPage'));
const SchedulePage = lazy(() => import('@/pages/portal/SchedulePage'));
const SupportPage = lazy(() => import('@/pages/portal/SupportPage'));
const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout'));
const AdminTimetablesPage = lazy(() => import('@/pages/admin/AdminTimetablesPage'));
const AdminClassesPage = lazy(() => import('@/pages/admin/AdminClassesPage'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'));
const AdminStudentsPage = lazy(() => import('@/pages/admin/AdminStudentsPage'));
const AdminInstructorsPage = lazy(() => import('@/pages/admin/AdminInstructorsPage'));
const AdminAdminsPage = lazy(() => import('@/pages/admin/AdminAdminsPage'));
const AdminCertificatesPage = lazy(() => import('@/pages/admin/AdminCertificatesPage'));
const AdminInternsPage = lazy(() => import('@/pages/admin/AdminInternsPage'));
const AdminAuditPage = lazy(() => import('@/pages/admin/AdminAuditPage'));
const AdminCoursesPage = lazy(() => import('@/pages/admin/AdminCoursesPage'));
const AdminCourseEditorPage = lazy(() => import('@/pages/admin/AdminCourseEditorPage'));
const AdminComplaintsPage = lazy(() => import('@/pages/admin/AdminComplaintsPage'));
const AdminAnnouncementsPage = lazy(() => import('@/pages/admin/AdminAnnouncementsPage'));
const AdminReportsPage = lazy(() => import('@/pages/admin/AdminReportsPage'));
const AdminMessagesPage = lazy(() => import('@/pages/admin/AdminMessagesPage'));
const AdminAffiliatesPage = lazy(() => import('@/pages/admin/AdminAffiliatesPage'));
const AdminBlogPage = lazy(() => import('@/pages/admin/AdminBlogPage'));
const AdminBlogEditorPage = lazy(() => import('@/pages/admin/AdminBlogEditorPage'));
const AdminWebinarsPage = lazy(() => import('@/pages/admin/AdminWebinarsPage'));
const AdminWebinarEditorPage = lazy(() => import('@/pages/admin/AdminWebinarEditorPage'));
const AdminWebinarRegistrantsPage = lazy(() => import('@/pages/admin/AdminWebinarRegistrantsPage'));
const AdminWebinarRegistrationsPage = lazy(() => import('@/pages/admin/AdminWebinarRegistrationsPage'));
const AdminPaymentsPage = lazy(() => import('@/pages/admin/AdminPaymentsPage'));
const AdminPromoCodesPage = lazy(() => import('@/pages/admin/AdminPromoCodesPage'));
const AdminNewsletterPage = lazy(() => import('@/pages/admin/AdminNewsletterPage'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'));
const AffiliateLayout = lazy(() => import('@/pages/affiliate/AffiliateLayout'));
const AffiliateDashboardPage = lazy(() => import('@/pages/affiliate/AffiliateDashboardPage'));
const AffiliateLinkPage = lazy(() => import('@/pages/affiliate/AffiliateLinkPage'));
const AffiliateTalkingPointsPage = lazy(() => import('@/pages/affiliate/AffiliateTalkingPointsPage'));
const AffiliateSwipeCopyPage = lazy(() => import('@/pages/affiliate/AffiliateSwipeCopyPage'));
const AffiliateGraphicsPage = lazy(() => import('@/pages/affiliate/AffiliateGraphicsPage'));
const AffiliatePayoutPage = lazy(() => import('@/pages/affiliate/AffiliatePayoutPage'));
const AffiliateProfilePage = lazy(() => import('@/pages/affiliate/AffiliateProfilePage'));
const AffiliateSupportPage = lazy(() => import('@/pages/affiliate/AffiliateSupportPage'));
const AffiliateSettingsPage = lazy(() => import('@/pages/affiliate/AffiliateSettingsPage'));
const InstructorLayout = lazy(() => import('@/pages/instructor/InstructorLayout'));
const InstructorDashboardPage = lazy(() => import('@/pages/instructor/InstructorDashboardPage'));
const InstructorCoursesPage = lazy(() => import('@/pages/instructor/InstructorCoursesPage'));
const InstructorCoursePage = lazy(() => import('@/pages/instructor/InstructorCoursePage'));
const InstructorAssignmentPage = lazy(() => import('@/pages/instructor/InstructorAssignmentPage'));
const InstructorGradingPage = lazy(() => import('@/pages/instructor/InstructorGradingPage'));
const InstructorComplaintsPage = lazy(() => import('@/pages/instructor/InstructorComplaintsPage'));
const InstructorProfilePage = lazy(() => import('@/pages/instructor/InstructorProfilePage'));
const InstructorSupportPage = lazy(() => import('@/pages/instructor/InstructorSupportPage'));
const InstructorSettingsPage = lazy(() => import('@/pages/instructor/InstructorSettingsPage'));
const StaffLoginPage = lazy(() => import('@/pages/auth/StaffLoginPage'));
const AffiliateLoginPage = lazy(() => import('@/pages/auth/AffiliateLoginPage'));
const StaffChangePasswordPage = lazy(() => import('@/pages/auth/StaffChangePasswordPage'));
const LiveClassroomPage = lazy(() => import('@/pages/portal/LiveClassroomPage'));
const LegalPage = lazy(() => import('@/pages/LegalPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

/** Old links (before the classroom left /portal) keep working. */
function LegacyClassroomRedirect() {
  const { id } = useParams();
  return <Navigate to={`/classroom/${id ?? ''}`} replace />;
}

/** An affiliate's referral link -- captures the slug, then sends the visitor straight into
 * registration (not /affiliate -- they might become a student, not necessarily a new
 * affiliate, so this shouldn't presume which) so RegisterPage can both pass the slug
 * through at signup and show a visible "referral applied" confirmation. */
function ReferralRedirect() {
  const { slug } = useParams();
  useEffect(() => {
    if (slug) setPendingReferralSlug(slug);
  }, [slug]);
  return <Navigate to="/register" replace />;
}

export function App() {
  return (
    <AuthProvider>
      <CookieConsentProvider>
        {/* Mounted once above the whole route tree, not inside Layout --
            every public page renders its own <Layout>, so a provider in
            there would reset (and drop Quill's in-progress conversation)
            on every navigation between pages. */}
        <QuillProvider>
          <ScrollToTop />
          <MetaPixel />
          <CookieConsent />
          <ChunkErrorBoundary>
            <Suspense fallback={<RouteFallback />}>
              <SplashGate />
              <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:slug" element={<CourseDetailPage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/resources/:slug" element={<ResourceDetailPage />} />
              <Route path="/webinar" element={<WebinarPage />} />
              <Route path="/webinar/register" element={<WebinarRegisterPage />} />
              <Route path="/webinar/thank-you" element={<WebinarThankYouPage />} />
              <Route path="/mba-certification-program" element={<MbaProgramPage />} />
              <Route path="/faqs" element={<FaqsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/newsletter/confirm" element={<NewsletterConfirmPage />} />
              <Route path="/newsletter/unsubscribe" element={<NewsletterUnsubscribePage />} />
              <Route path="/verify/:credentialId" element={<VerifyCertificatePage />} />
              <Route path="/verify-internship" element={<VerifyInternshipPage />} />
              <Route path="/verify-internship/:referenceNumber" element={<VerifyInternshipPage />} />
              <Route path="/shop" element={<ShopPage />} />
              {/* Legacy slug — the product's slug was corrected. */}
              <Route
                path="/shop/laptop-stand-p43fallen-key"
                element={<Navigate to="/shop/laptop-stand-p43f-allen-key" replace />}
              />
              <Route path="/shop/:slug" element={<ProductDetailPage />} />
              <Route path="/instructors" element={<InstructorsPage />} />
              <Route path="/why-join" element={<WhyJoinPage />} />
              <Route path="/aiit-blueprint" element={<BlueprintPage />} />
              <Route path="/affiliate" element={<AffiliatePage />} />
              <Route path="/r/:slug" element={<ReferralRedirect />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/auth/callback" element={<AuthCallbackPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              {/* First sign-in on a one-time password (today: an affiliate application's own login) -- RequireRole/RequireAffiliate redirect here. */}
              <Route
                path="/change-password"
                element={
                  <RequireAuth>
                    <ChangePasswordPage />
                  </RequireAuth>
                }
              />

              <Route
                path="/portal"
                element={
                  <RequireAuth>
                    <RequireRole allow={['learner']}>
                      <PortalLayout />
                    </RequireRole>
                  </RequireAuth>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route
                  path="courses"
                  element={
                    <RequireCompleteProfile>
                      <MyCoursesPage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="courses/:slug"
                  element={
                    <RequireCompleteProfile>
                      <CourseWorkspacePage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="certificates"
                  element={
                    <RequireCompleteProfile>
                      <CertificatesPage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="assignments"
                  element={
                    <RequireCompleteProfile>
                      <AssignmentsPage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="practice"
                  element={
                    <RequireCompleteProfile>
                      <PracticePage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="resources"
                  element={
                    <RequireCompleteProfile>
                      <PortalResourcesPage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="webinars"
                  element={
                    <RequireCompleteProfile>
                      <WebinarsPage />
                    </RequireCompleteProfile>
                  }
                />
                <Route
                  path="schedule"
                  element={
                    <RequireCompleteProfile>
                      <SchedulePage />
                    </RequireCompleteProfile>
                  }
                />
                <Route path="support" element={<SupportPage />} />
                <Route path="profile" element={<ProfilePage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="settings" element={<SettingsPage />} />
              </Route>

              {/* The live classroom is full-screen (its own AIIT-branded header, no portal chrome) and open to
                  every signed-in role: students join, instructors run it, admins can moderate. */}
              <Route
                path="/classroom/:id"
                element={
                  <RequireAuth>
                    <LiveClassroomPage />
                  </RequireAuth>
                }
              />
              <Route path="/portal/classes/:id" element={<LegacyClassroomRedirect />} />

              {/* Affiliate sign-in: its own page (like /staff/login), not the shared
                  /login -- affiliates are a regular (learner-login) account under the
                  hood, but have no reason to land on the student sign-in form. */}
              <Route path="/affiliate/login" element={<AffiliateLoginPage />} />

              {/* First sign-in on a one-time password, namespaced under /affiliate
                  like /staff/change-password is under /staff -- same ChangePasswordPage
                  component (its own destination logic already sends an affiliate to
                  /affiliate-portal on success), just reached from a URL that matches
                  where the rest of this portal lives instead of the bare, student-
                  flavoured /change-password. */}
              <Route
                path="/affiliate/change-password"
                element={
                  <RequireAuth to="/affiliate/login">
                    <ChangePasswordPage />
                  </RequireAuth>
                }
              />

              {/* Affiliate portal: a regular (learner-login) account, not staff -- gated on
                  having an Affiliate row at all, not on approval status (the dashboard
                  itself shows pending/in-review/approved/rejected). */}
              <Route
                path="/affiliate-portal"
                element={
                  <RequireAuth to="/affiliate/login">
                    <RequireAffiliate>
                      <AffiliateLayout />
                    </RequireAffiliate>
                  </RequireAuth>
                }
              >
                <Route index element={<AffiliateDashboardPage />} />
                <Route path="link" element={<AffiliateLinkPage />} />
                <Route path="resources/talking-points" element={<AffiliateTalkingPointsPage />} />
                <Route path="resources/swipe-copy" element={<AffiliateSwipeCopyPage />} />
                <Route path="resources/graphics" element={<AffiliateGraphicsPage />} />
                <Route path="payout" element={<AffiliatePayoutPage />} />
                <Route path="profile" element={<AffiliateProfilePage />} />
                <Route path="support" element={<AffiliateSupportPage />} />
                <Route path="settings" element={<AffiliateSettingsPage />} />
              </Route>

              {/* Staff sign-in (no sign-up: accounts are created by an admin) */}
              <Route path="/staff/login" element={<StaffLoginPage />} />
              <Route
                path="/staff/change-password"
                element={
                  <RequireAuth to="/staff/login">
                    <RequireRole allow={['admin', 'instructor']} allowMustChangePassword>
                      <StaffChangePasswordPage />
                    </RequireRole>
                  </RequireAuth>
                }
              />

              {/* Admin portal. RequireRole is UX only -- every /admin API endpoint enforces the admin role itself. */}
              <Route
                path="/admin"
                element={
                  <RequireAuth to="/staff/login">
                    <RequireRole allow={['admin']}>
                      <AdminLayout />
                    </RequireRole>
                  </RequireAuth>
                }
              >
                <Route index element={<AdminDashboardPage />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="instructors" element={<AdminInstructorsPage />} />
                <Route path="admins" element={<AdminAdminsPage />} />
                <Route path="certificates" element={<AdminCertificatesPage />} />
                <Route path="courses" element={<AdminCoursesPage />} />
                <Route path="courses/new" element={<AdminCourseEditorPage />} />
                <Route path="courses/:id" element={<AdminCourseEditorPage />} />
                <Route path="timetables" element={<AdminTimetablesPage />} />
                <Route path="classes" element={<AdminClassesPage />} />
                <Route path="complaints" element={<AdminComplaintsPage />} />
                <Route path="affiliates" element={<AdminAffiliatesPage />} />
                <Route path="interns" element={<AdminInternsPage />} />
                <Route path="blog" element={<AdminBlogPage />} />
                <Route path="blog/new" element={<AdminBlogEditorPage />} />
                <Route path="blog/:id" element={<AdminBlogEditorPage />} />
                <Route path="webinars" element={<AdminWebinarsPage />} />
                <Route path="webinars/new" element={<AdminWebinarEditorPage />} />
                <Route path="webinars/:id" element={<AdminWebinarEditorPage />} />
                <Route path="webinars/:id/registrants" element={<AdminWebinarRegistrantsPage />} />
                <Route path="webinar-registrations" element={<AdminWebinarRegistrationsPage />} />
                <Route path="announcements" element={<AdminAnnouncementsPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="promo-codes" element={<AdminPromoCodesPage />} />
                <Route path="newsletter" element={<AdminNewsletterPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="audit" element={<AdminAuditPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Instructor portal */}
              <Route
                path="/instructor"
                element={
                  <RequireAuth to="/staff/login">
                    <RequireRole allow={['instructor']}>
                      <InstructorLayout />
                    </RequireRole>
                  </RequireAuth>
                }
              >
                <Route index element={<InstructorDashboardPage />} />
                <Route path="classes" element={<SchedulePage />} />
                <Route path="courses" element={<InstructorCoursesPage />} />
                <Route path="courses/:courseId" element={<InstructorCoursePage />} />
                <Route path="assignments/:id" element={<InstructorAssignmentPage />} />
                <Route path="grading" element={<InstructorGradingPage />} />
                <Route path="complaints" element={<InstructorComplaintsPage />} />
                <Route path="profile" element={<InstructorProfilePage />} />
                <Route path="support" element={<InstructorSupportPage />} />
                <Route path="settings" element={<InstructorSettingsPage />} />
              </Route>

              <Route path="/privacy-policy" element={<LegalPage kind="privacy" />} />
              <Route path="/terms" element={<LegalPage kind="terms" />} />

              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ChunkErrorBoundary>
        </QuillProvider>
      </CookieConsentProvider>
    </AuthProvider>
  );
}
