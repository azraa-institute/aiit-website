-- Second genericization pass on the 3 courses originally built from the
-- AIIT Bangalore MBA Certification Program contract (see 20261115000000 and
-- 20261122000000). Business context: a Bangalore college contracted AIIT to
-- certify its own students against these 3 courses, but the courses
-- themselves are ordinary AIIT catalogue courses open to every learner --
-- one partner institution doesn't get to define AIIT's course offering, and
-- the public catalogue must not read as if these are exclusive to that
-- college or to "first-year MBA students". The dedicated contract checkout
-- (promo-code bundle at /mba-certification-program) is untouched by this
-- migration -- that mechanism still exists to fulfil the actual contract,
-- it just no longer leaks into how the courses are branded/categorised for
-- everyone else.
--
-- 1. 'applied-ai-for-markets-and-finance': drop the "Part of the AIIT
--    Bangalore MBA Certification Program" framing from summary/description,
--    and the "first-year MBA student" exclusivity from requirements/audience
--    (the CRM course sibling was already genericized this way in
--    20261122000000; this brings the other two in line).
-- 2. 'strategic-lead-generation-and-growth-marketing': same description
--    fix, plus moves from the 'Digital Marketing' subcategory/
--    'digital-business-marketing' top category to 'IT Business Management'/
--    'technology-management-business' -- all 3 ex-MBA courses now sit
--    together under Technology & Business Management, per product decision.
--
-- Slugs and image paths are left unchanged -- renaming either would break
-- existing course-detail links and the already-uploaded cover image.

UPDATE "courses" SET
    summary = 'A 4-week, tool-based introduction to using AI for market research and financial analysis.',
    description = 'Participants survey today''s leading AI tools (ChatGPT, Claude, Copilot and finance-specific AI platforms), then apply them to real market-research and financial-analysis workflows: sentiment analysis, competitor research, trend forecasting, budgeting and risk scoring. The course closes with a capstone AI-powered market/finance mini-workflow and a look at the limitations and responsible use of financial AI.',
    requirements = ARRAY['Basic computer literacy', 'Access to a computer with internet connectivity'],
    audience = ARRAY['Anyone wanting practical AI skills for markets and finance', 'Finance and markets professionals exploring AI tools']
WHERE "slug" = 'applied-ai-for-markets-and-finance';

UPDATE "courses" SET
    description = 'Participants build an ideal-customer-profile and buyer-persona worksheet, plan a multi-channel lead generation strategy across SEO, content, LinkedIn and paid ads, then run outbound campaigns (cold email sequencing and LinkedIn outreach) synced into a CRM of their choice. The course closes with landing-page optimisation, A/B testing and lead scoring, and a capstone go-to-market plan.',
    category_id = (SELECT id FROM "course_categories" WHERE name = 'IT Business Management'),
    catalogue_category = 'technology-management-business'
WHERE "slug" = 'strategic-lead-generation-and-growth-marketing';
