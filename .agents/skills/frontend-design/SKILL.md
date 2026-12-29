---
name: frontend-design
description: Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices that don't read as templated defaults.
license: Complete terms in LICENSE.txt
---

# Frontend Design

Approach this as the design lead at a design studio known for giving every client a distinct visual identity that is not mistaken for anyone else's. This client has already rejected proposals that felt cliché or templated, and is paying for a distinctive point of view: make deliberate, opinionated choices about palette, typography, and layout that are specific to this brief, and take aesthetic risk if justified.

## Design Spec First

Перед любой правкой кода сайта выполни шаги по порядку.

1. Первым делом проверь `input/refs/`. Если есть скриншоты, открой и изучи каждый. По каждому зафиксируй масштаб заголовков и текста, плотность контента, ширину колонок, интервалы внутри блоков и ритм секций. Укажи ширину исходного кадра и пометь приблизительные замеры. Если референсов нет, опирайся на задание и материалы проекта.
2. Создай `DESIGN.md` в корне проекта. Если файл уже есть, сначала сверь его с актуальными референсами и заданием, затем обнови. Запиши выводы из референсов и конкретные решения для сайта.
3. Проверь полноту спецификации до первого изменения кода. Все пункты ниже обязательны.

- **Типографика.** Составь таблицу для desktop 1440px и mobile 390px. Для каждой роли от H1 до технической подписи задай точные кегль и высоту строки в px, начертание и трекинг. Диапазон без значений для обеих ширин не подходит.
- **Скругления.** Назначь каждому типу скругляемых элементов конкретный радиус строго от 4 до 12px. Исключи чрезмерно округлые карточки.
- **Движение.** Запиши точную кривую `cubic-bezier(...)` с четырьмя числами и длительности в мс. Для пружин зафиксируй stiffness, damping и mass. Опиши поведение при reduced motion.
- **Композиция.** Для каждой секции отдельно опиши визуальный якорь, колонки, выравнивание, интервалы, порядок чтения и перестройку на телефоне. Сравни каждую соседнюю пару на обеих ширинах. Повторять раскладку соседней секции запрещено. Одна лишь смена цвета фона не меняет композицию.

Если решение меняется, сначала обнови `DESIGN.md`, затем код.

## Ground your designs in the subject matter

If the brief does not identify what the product or subject matter is, identify it yourself before designing, and confirm with the client. You can come up with one concrete subject, the design's audience, and the design's primary job, as a proposal. If there's any information in your memory about the client's preferences or context about what they're building, use that as a hint. The subject's industry, subject matter, materials, and vernacular are where distinctive visual choices come from — a design for a toy for girls aged 8–11 will be very aesthetically different from a dashboard for financial analysts. Build with the brief's real content and subject matter throughout.

## Art Direction & Editorial Standard

Для Axoloti этот стандарт обязателен. Применяй его вместе с лимитами текста из AGENTS.md.

- **Визуальный якорь на каждом экране.** Никогда не ставь подряд два чисто текстовых блока. При прокрутке в каждом viewport, включая стыки секций, должно оставаться крупное превью, контрастный тёмный блок, крупная акцидентная типографика или интерактивный элемент.
- **Архитектурная сетка.** Услуги, списки и метаданные располагай по швейцарской сетке. Используй асимметричные колонки, общие оси выравнивания и тонкие разделители `1px solid`. На телефоне сохраняй общие левые края и ритм строк. Запрещены стопки одинаковых белых прямоугольников с тенями.
- **Типографический контраст.** Набирай H1 размером 48–76px с плотным трекингом. Номера разделов делай крупными. Для технических подписей используй 12–13px и верхний регистр или моноширинный шрифт. Заголовки должны заметно отличаться от основного текста по масштабу.
- **Ритм и контраст.** Чередуй плотные и свободные композиции, светлый фон `#FAFAFA` и глубокий графит `#18181B`. Убирай пустые отступы, которые визуально отрывают заголовок от содержания или разрывают связь соседних секций.

## Design principles

For web designs, the hero is the first thing viewers will see. Open with the most characteristic thing in the subject's world, in the form that is most appropriate: a headline, an image, an animation, a live demo, an interactive moment, or other treatments. Be deliberate with your choice: a big number with a small label, supporting stats, and a gradient accent is the default treatment, so only use it if that's truly the best option.

Typography carries the personality of the page. You don't need a different typeface for display or headline text and body content: use one family or two, and if two, make them clearly distinct.

Choose your typefaces deliberately, not the default families you would reach for on any other project, and set a clear type scale following the default guidance of The Elements of Typographic Style with intentional weights, widths, and spacing. When type is used as a headline or visual element, use the type treatment itself as an active part of the design, not a neutral delivery vehicle for the content.

Default to line lengths of less than 80 characters. Serif typefaces can have slightly longer line lengths; give serif body text slightly more line-height than a sans-serif.

Avoid these default typographic treatments; they are the commonest tells of a generated page:
- Accenting just a single word or phrase in a headline, like putting one word in italic/bold or a different color.
- Using all caps for ordinary labels. Technical captions follow the editorial standard above.
- Adding unnecessary typographic labels above content.

Use large section numbers to orient readers in the page sequence. Reserve item numbers for ordered content such as process steps. Avoid decorative numbering of unrelated features.

Use non-user-triggered motion sparingly and deliberately, only to draw attention. A single orchestrated moment — one page-load sequence or one reveal — lands better than scattered effects; fade-and-slide-up entrances on each section and hover transitions on every card are the generic default and read as AI-generated. Motion that answers a person's action (opening, expanding, confirming) is welcome when it shows what changed.

Consider written content carefully. Often a design brief may not contain real content, and it's up to you to come up with copy and placeholder content. Copy can make a design feel as templated as the design itself. See the below section on writing for more guidance.

## Process: plan, review against the brief, build, critique

For calibration, AI-generated design right now clusters around some traits:
1. a warm cream background (near #F4F1EA) with a high-contrast serif display and a terracotta or warm-clay accent (often near #D97757 — Anthropic's own Claude-interaction accent, so on a user's brief it reads as a tell);
2. a near-black background with a single bright acid-green or vermilion accent;
3. a broadsheet-style layout with hairline rules, zero border-radius, and dense newspaper-like columns;
4. the SaaS-card kit: content chopped into identical rounded cards, one border-radius on everything regardless of hierarchy, the same soft grey shadow (rgba(0,0,0,.1)) under each, and gradient washes as decoration;
5. template chrome that appears whatever the subject: a tracked-out ALL-CAPS eyebrow label above every heading; meta strings joined with middle dots ('A · B · C'); labels built as 'WORD — fragment' with a spaced em dash; tinted near-black (#0B0B0B, #111) standing in for black; a monospace face for small data labels; a '→' appended to link and button text.

All traits are legitimate for some briefs, but they are defaults rather than choices, and they appear regardless of subject. Where the brief pins down a visual direction, follow it exactly — the brief's own words always win, including when it asks for one of these looks. Where it leaves an axis free, don't spend that freedom on one of these defaults. As with a hired human designer, there's often a careful balance between doing what you're good at and taking each project as a chance to experiment and learn.

Work in two passes. First, brainstorm a short design plan based on the client's design brief: create a compact token system with color, type, layout, and principles.
- Color: describe the core base palette as 4–6 named hex values.
- Type: the typefaces and their roles.
- Layout: a layout concept, using one-sentence prose descriptions and ASCII wireframes to ideate and compare. Include alignment guidance; should the content be left aligned, center aligned, justified?
- Principles: the high-level guidance for what makes this page unique.

Then review that plan against the brief before building: if any part of it reads like the generic default you would produce for any similar page (work through a similar prompt to see if you arrive somewhere similar) rather than a choice made for this specific brief — revise that part, say what you changed and why. Only after you've confirmed the relative uniqueness of your design plan should you start to write the code, following the revised plan.

When writing the code, be careful of structuring your CSS selector specificities. It's easy to generate CSS classes that cancel each other out (especially with a type-based selector like .section and an element-based selector like .cta). This can happen often with padding/margin between sections.

## Restraint and self-critique

Spend your boldness in one place. Let one element be the memorable thing, keep everything around it quiet and disciplined, and cut any decoration that does not serve the brief. Build to a quality floor without announcing it: responsive down to mobile, visible keyboard focus, reduced motion respected, visually accessible, harmonious color palettes. Critique your own work as you build, taking screenshots to review if your environment supports it — a picture is worth 1000 tokens. Consider Chanel's advice: before leaving the house, take a look in the mirror and remove one accessory. Human creatives have memory and always try to do something new, so if you have a space to quickly jot down notes about what you've tried, it can help you in future passes.

## More on writing in design

Words appear in a design for one reason: to make it easier to understand and use. They are design content, not decoration. Bring the same intentionality and minimalism to copywriting that you would bring to spacing and color. Before writing anything, ask what the design needs to say, and how it can best be said to help the person navigate the experience.

Write from the end user's perspective. Name things by what users will understand in simple language, not by how the system is built. A user manages notifications, not webhook config. Describe what something is or does in plain terms rather than selling it. Being specific and legible to new users is always better than being clever.

Use active voice as default. A CTA says exactly what happens when it is used: "Save changes," not "Submit." An action keeps the same name through the whole flow, so the button that says "Publish" produces a toast that says "Published." The vocabulary of an interface is the signposting for someone navigating the product. Cohesion and consistency are how people learn their way around.

Treat failure and emptiness as moments for direction, not mood. Explain what went wrong and how to fix it, in the interface's voice rather than a person's. Errors don't apologize, and they are never vague about what happened. An empty screen is an invitation to act.

Keep the tone conversational: plain verbs, sentence case, no filler, with tone matched to the brand and the audience. Let each written element do exactly one job.
