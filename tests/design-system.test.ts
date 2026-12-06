import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as UI from "@/components/ui";
import { BRAND_COLORS } from "@/config/site";

describe("Phase 3 Design System & UI Components", () => {
  it("exports all required reusable UI components", () => {
    expect(UI.Button).toBeDefined();
    expect(UI.IconButton).toBeDefined();
    expect(UI.Card).toBeDefined();
    expect(UI.CardHeader).toBeDefined();
    expect(UI.CardTitle).toBeDefined();
    expect(UI.CardDescription).toBeDefined();
    expect(UI.CardContent).toBeDefined();
    expect(UI.CardFooter).toBeDefined();
    expect(UI.ServiceCard).toBeDefined();
    expect(UI.SectionHeading).toBeDefined();
    expect(UI.Badge).toBeDefined();
    expect(UI.StatusBadge).toBeDefined();
    expect(UI.Input).toBeDefined();
    expect(UI.Textarea).toBeDefined();
    expect(UI.Select).toBeDefined();
    expect(UI.Checkbox).toBeDefined();
    expect(UI.RadioGroup).toBeDefined();
    expect(UI.Modal).toBeDefined();
    expect(UI.Dialog).toBeDefined();
    expect(UI.ConfirmDialog).toBeDefined();
    expect(UI.Dropdown).toBeDefined();
    expect(UI.Tabs).toBeDefined();
    expect(UI.Accordion).toBeDefined();
    expect(UI.Tooltip).toBeDefined();
    expect(UI.ToastProvider).toBeDefined();
    expect(UI.useToast).toBeDefined();
    expect(UI.Pagination).toBeDefined();
    expect(UI.DataTable).toBeDefined();
    expect(UI.Skeleton).toBeDefined();
    expect(UI.CardSkeleton).toBeDefined();
    expect(UI.TableSkeleton).toBeDefined();
    expect(UI.EmptyState).toBeDefined();
    expect(UI.ErrorState).toBeDefined();
  });

  it("matches approved CGSOFT SOLUTIONS brand palette", () => {
    expect(BRAND_COLORS.primaryBlue).toBe("#2563EB");
    expect(BRAND_COLORS.secondaryPurple).toBe("#6D28D9");
    expect(BRAND_COLORS.darkBackground).toBe("#0B1020");
    expect(BRAND_COLORS.lightBackground).toBe("#F8FAFC");
    expect(BRAND_COLORS.accentCyan).toBe("#22D3EE");
    expect(BRAND_COLORS.darkText).toBe("#111827");
    expect(BRAND_COLORS.lightText).toBe("#F8FAFC");
  });

  it("configures globals.css with overflow protection, Devanagari fallback, and focus-visible rules", () => {
    const css = readFileSync(
      resolve(process.cwd(), "src/app/globals.css"),
      "utf8"
    );
    expect(css).toContain("overflow-x: clip");
    expect(css).toContain("Noto Sans Devanagari");
    expect(css).toContain(":focus-visible");
    expect(css).toContain("#0b1020");
    expect(css).toContain("#f8fafc");
  });
});
