import { test, expect, type Page } from "@playwright/test";
import { DESKTOP, DEVICES, PAGES, PHONE } from "./pages";

// Ids double as the anchors other pages link to (Home links to #aws).
const ROLE_IDS = ["aws", "cs-4670-ta", "nonlinear", "pi-delta-psi", "igem"];

const roles = (page: Page) => page.locator("[data-role]");
const role = (page: Page, id: string) => page.locator(`[data-role]#${id}`);

test.describe("on a desktop", () => {
  test.use({ viewport: DESKTOP });
  test.beforeEach(async ({ page }) => {
    await page.goto("/experience");
  });

  test("roles run newest first, each with its anchor", async ({ page }) => {
    await expect(roles(page)).toHaveCount(ROLE_IDS.length);
    const ids = await roles(page).evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(ROLE_IDS);
  });

  test("every role tells problem, build and result, then stack tags", async ({
    page,
  }) => {
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      await expect(entry.getByRole("heading", { level: 2 })).toHaveCSS(
        "font-family",
        /Noto Serif Display/,
      );
      for (const label of ["The problem", "What I built", "Result"]) {
        const term = entry.locator("dt", { hasText: label });
        await expect(term).toHaveCSS("font-family", /JetBrains Mono/);
        await expect(term.locator("+ dd")).not.toBeEmpty();
      }
      const tags = entry.getByRole("list", { name: "Stack" }).locator("li");
      expect(await tags.count()).toBeGreaterThan(0);
      await expect(tags.first()).toHaveCSS("font-family", /JetBrains Mono/);
    }
  });

  test("the Amazon result shows the cleared figures in forest serif", async ({
    page,
  }) => {
    const figures = role(page, "aws").locator("[data-figure]");
    await expect(figures).toHaveCount(2);
    await expect(figures.nth(0)).toHaveText(/70%\s*less manual review/);
    await expect(figures.nth(1)).toHaveText(
      /91%\s*of employee sessions recognized with no false matches/,
    );
    const value = figures.first().locator("[data-figure-value]");
    await expect(value).toHaveCSS("font-family", /Noto Serif Display/);
    await expect(value).toHaveCSS("color", "rgb(44, 92, 56)");
  });

  for (const [id, figures] of [
    [
      "nonlinear",
      ["70% less manual parsing", "63% fewer document errors", "15+ firms"],
    ],
    ["pi-delta-psi", ["200% more views", "$4,000 raised", "85% more traffic"]],
    [
      "igem",
      ["Gold medal", "460 teams competing", "Nominee for Best Presentation"],
    ],
    ["cs-4670-ta", ["170+ students", "20-person course staff"]],
  ] as const) {
    test(`the ${id} result shows its confirmed figures`, async ({ page }) => {
      const entry = role(page, id);
      await expect(entry.locator("[data-figure]")).toHaveText([...figures]);
      await expect(entry.locator("[data-outcome]")).toHaveCount(0);
    });
  }

  test("the iGEM entry names the Grand Jamboree", async ({ page }) => {
    await expect(role(page, "igem")).toContainText("iGEM Grand Jamboree");
  });

  test("dates and location sit in mono to the left of each role", async ({
    page,
  }) => {
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      const when = entry.locator("[data-when]");
      await expect(when).toHaveCSS("font-family", /JetBrains Mono/);
      const whenBox = (await when.boundingBox())!;
      const headingBox = (await entry
        .getByRole("heading", { level: 2 })
        .boundingBox())!;
      expect(whenBox.x + whenBox.width).toBeLessThan(headingBox.x);
    }
    await expect(role(page, "aws").locator("[data-when]")).toContainText(
      "JUN–AUG 2026",
    );
  });

  test("the rail has one dot per role, the newest in forest", async ({
    page,
  }) => {
    const dots = page.locator("[data-role] [data-dot]");
    await expect(dots).toHaveCount(ROLE_IDS.length);
    await expect(dots.first()).toHaveCSS("background-color", "rgb(44, 92, 56)");
    for (let i = 1; i < ROLE_IDS.length; i++) {
      await expect(dots.nth(i)).not.toHaveCSS(
        "background-color",
        "rgb(44, 92, 56)",
      );
    }
  });

  test("education, coursework and skills close the page", async ({ page }) => {
    const education = page.getByRole("region", { name: "Education" });
    await expect(education).toContainText("Cornell University");
    await expect(
      education.getByText("AUG 2023–MAY 2027 · GPA 3.72", { exact: true }),
    ).toBeVisible();
    const groups = education.locator("[data-course-group]");
    const labels = await groups
      .locator("[data-course-group-label]")
      .allTextContents();
    expect(labels.map((l) => l.trim())).toEqual([
      "Systems",
      "AI and ML",
      "Foundations",
      "Data and design",
    ]);
    await expect(groups.locator("li")).toHaveCount(17);
    await expect(groups.locator("[data-course-group-label]").first()).toHaveCSS(
      "font-family",
      /JetBrains Mono/,
    );

    await expect(page.getByRole("region", { name: "Skills" })).toContainText(
      "Kotlin",
    );
    // Both come after the last role.
    const lastRole = (await roles(page).last().boundingBox())!;
    const educationBox = (await education.boundingBox())!;
    expect(educationBox.y).toBeGreaterThan(lastRole.y + lastRole.height);
  });

  test("reflections are not built yet", async ({ page }) => {
    await expect(page.getByRole("button", { name: /reflection/i })).toHaveCount(
      0,
    );
  });
});

test.describe("on a phone", () => {
  test.use({ viewport: PHONE });

  test("dates move above each role", async ({ page }) => {
    await page.goto("/experience");
    for (const id of ROLE_IDS) {
      const entry = role(page, id);
      const whenBox = (await entry.locator("[data-when]").boundingBox())!;
      const headingBox = (await entry
        .getByRole("heading", { level: 2 })
        .boundingBox())!;
      expect(whenBox.y + whenBox.height).toBeLessThanOrEqual(headingBox.y);
    }
  });
});

for (const [device, viewport] of DEVICES) {
  test(`The AWS deep link lands on the AWS role (${device})`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/experience#aws");
    await expect(page).toHaveURL(/\/experience#aws$/);

    const heading = role(page, "aws").getByRole("heading", { level: 2 });
    await expect(heading).toBeInViewport();
    const header = (await page.locator("header").first().boundingBox())!;
    const headingBox = (await heading.boundingBox())!;
    expect(headingBox.y).toBeGreaterThanOrEqual(header.y + header.height);
  });
}

// Fact ledger: figures not published, retired AWS wording, and AWS details
// that were never cleared for page copy must not reach any page.
const NOT_PUBLIC = [
  "88%",
  "290,000",
  "350,000",
  /\b(3|10)[- ]minute/,
  "450 stores",
];

for (const path of PAGES) {
  test(`${path} publishes no withheld or retired figure`, async ({ page }) => {
    await page.goto(path);
    // A figure's value and label are separate blocks; read them as one line.
    const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    for (const figure of NOT_PUBLIC) {
      if (typeof figure === "string") expect(text).not.toContain(figure);
      else expect(text).not.toMatch(figure);
    }
  });
}

for (const [device, viewport] of DEVICES) {
  test.describe(`Experience details on ${device}`, () => {
    test.use({ viewport });
    test.beforeEach(async ({ page }) => {
      await page.goto("/experience");
    });

    test("organization logos load and skills remain static tags", async ({
      page,
    }) => {
      const logos = page.locator(
        '[data-role] img, [aria-labelledby="education"] img',
      );
      await expect(logos).toHaveCount(6);
      for (const logo of await logos.all()) {
        await expect(logo).toHaveAttribute("alt", "");
        const size = device === "desktop" ? "64px" : "52px";
        await expect(logo).toHaveCSS("width", size);
        await expect(logo).toHaveCSS("height", size);
        await expect
          .poll(() =>
            logo.evaluate((img: HTMLImageElement) => img.naturalWidth),
          )
          .toBeGreaterThan(0);
      }
      const skills = page.getByRole("region", { name: "Skills" });
      await expect(skills.getByRole("listitem")).toHaveCount(19);
      await expect(
        skills
          .getByRole("listitem")
          .filter({ hasText: "AWS (SQS, SNS, S3, Textract)" }),
      ).toHaveCount(1);
      await expect(skills.getByRole("button")).toHaveCount(0);
    });

    test("each course opens its own dialog and restores keyboard focus", async ({
      page,
    }) => {
      const triggers = page.locator("[data-course]");
      await expect(triggers).toHaveCount(17);
      for (const button of await triggers.all()) {
        await button.press("Enter");
        const dialog = page.getByRole("dialog");
        await expect(dialog).toHaveAttribute(
          "id",
          (await button.getAttribute("aria-controls"))!,
        );
        await expect(dialog).toHaveAccessibleName(/^(CS|ECE|INFO) \d{4} .+/);
        await expect(dialog).toBeInViewport({ ratio: 0.99 });
        await expect(
          dialog.getByRole("button", { name: "Close course details" }),
        ).toBeFocused();
        await page.keyboard.press("Escape");
        await expect(button).toBeFocused();
      }
    });

    test("Database Systems opens its course details", async ({ page }) => {
      await page.getByRole("button", { name: "Database Systems" }).click();
      const dialog = page.getByRole("dialog", {
        name: "CS 4320 Introduction to Database Systems",
      });
      await expect(dialog).toContainText("transaction management");
    });

    test("course details close by button and backdrop", async ({ page }) => {
      const button = page.getByRole("button", {
        name: "Distributed Computing Principles",
      });
      await button.click();
      const dialog = page.getByRole("dialog", {
        name: "CS 5414 Distributed Computing Principles",
      });
      await expect(dialog).toContainText("CS 4999 or CS 5999.");
      await dialog.getByRole("button").click();
      await expect(dialog).toBeHidden();
      await button.click();
      await page.mouse.click(5, 5);
      await expect(dialog).toBeHidden();
    });
  });
}

test("a long description scrolls inside a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.goto("/experience");
  await page.getByRole("button", { name: "Data Science" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeInViewport({ ratio: 0.99 });
  await dialog.hover();
  await page.mouse.wheel(0, 700);
  await expect
    .poll(() => dialog.evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
