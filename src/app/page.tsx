"use client";

import { useState } from "react";
import { generateText } from "ai";
import { deepseek } from "@ai-sdk/deepseek";

function getDeepSeekClient() {
  return deepseek("deepseek-chat");
}

const CASE_TYPES = ["Intake", "Ongoing Case", "Termination", "Appeal", "Recertification"];
const LANGUAGES = ["English", "Spanish", "Vietnamese", "Mandarin", "Cantonese", "Korean", "Tagalog", "Russian", "Arabic", "Other"];

type Section = { title: string; fields: { label: string; key: string; type: string; placeholder: string; options?: string[]; required?: boolean }[] };

const SECTIONS: Section[] = [
  {
    title: "Household Info",
    fields: [
      { label: "Household Size", key: "householdSize", type: "text", placeholder: "Number of people in household", required: true },
      { label: "Household Composition", key: "composition", type: "textarea", placeholder: "Describe household members (adults, children, elderly, disabled)..." },
      { label: "State/County of Residence", key: "location", type: "text", placeholder: "e.g., Los Angeles County, California", required: true },
      { label: "Primary Language", key: "language", type: "select", placeholder: "Select language...", options: LANGUAGES },
    ],
  },
  {
    title: "Income & Assets",
    fields: [
      { label: "Monthly Income by Source", key: "income", type: "textarea", placeholder: "List all income: wages, SSDI, child support, etc.\ne.g., Wages: $1,800/mo\nSSDI: $900/mo", required: true },
      { label: "Total Monthly Income ($)", key: "totalIncome", type: "text", placeholder: "e.g., 2700" },
      { label: "Assets (bank accounts, property, vehicles)", key: "assets", type: "textarea", placeholder: "List all assets with estimated values..." },
    ],
  },
  {
    title: "Expenses & Benefits",
    fields: [
      { label: "Monthly Expenses (rent, utilities, medical)", key: "expenses", type: "textarea", placeholder: "List major monthly expenses:\nRent: $1,200\nUtilities: $150\nMedical: $300" },
      { label: "Currently Received Benefits", key: "currentBenefits", type: "textarea", placeholder: "e.g., SNAP: $200/mo, Medicaid, Section 8" },
      { label: "Benefits Applying For", key: "applyingFor", type: "textarea", placeholder: "e.g., TANF, SNAP, LIHEAP, housing assistance" },
    ],
  },
  {
    title: "Case Details",
    fields: [
      { label: "Case Type", key: "caseType", type: "select", placeholder: "Select case type...", options: CASE_TYPES },
      { label: "Primary Case Issue/Need", key: "issue", type: "textarea", placeholder: "Describe the primary reason for this case or appointment...", required: true },
      { label: "Client Goals and Barriers", key: "goals", type: "textarea", placeholder: "What does the client want to achieve? What barriers exist?" },
    ],
  },
];

export default function SocialServicesPage() {
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [output, setOutput] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleGenerate = async () => {
    setLoading(true);
    setOutput("");
    try {
      const { text } = await generateText({
        model: getDeepSeekClient(),
        prompt: `You are an expert social worker and benefits navigator. Generate a complete eligibility screening and case notes package for the following client.

CLIENT INFORMATION:
${Object.entries(formData).map(([k, v]) => `${k}: ${v}`).join("\n")}

Generate a comprehensive social services eligibility screening package containing ALL of the following:

# SOCIAL SERVICES ELIGIBILITY SCREENING PACKAGE

## 1. PROGRAM ELIGIBILITY MATRIX
Create a detailed eligibility matrix for each relevant program (SNAP, Medicaid, TANF, SSI, housing assistance, LIHEAP, WIC, school meals, etc.):
- Program name and brief description
- Federal/state eligibility thresholds (income limits as % of Federal Poverty Level)
- Asset limits
- Work requirements
- Citizenship/immigration requirements
- Preliminary eligibility determination for this household

## 2. ESTIMATED BENEFIT AMOUNTS
For each likely-eligible program, provide:
- Estimated monthly benefit amount
- Calculation methodology used
- Verification documents required
- Common reasons for denial (to help client avoid)

## 3. APPLICATION PRIORITY RANKING
Rank the programs the client should apply for, considering:
- Urgency of need
- Likelihood of approval
- Benefit amount
- Application complexity
- Wait times
Include a recommended application sequence and timeline.

## 4. REQUIRED DOCUMENTS CHECKLIST
Create a comprehensive document checklist organized by program:
- Identity documents
- Income verification
- Asset documentation
- Residency verification
- Expense documentation
- Special program requirements
Indicate which documents the client already has vs. still needs.

## 5. STRUCTURED CASE NOTE (SOAP FORMAT)
Write a professional SOAP case note:
- **S (Subjective)**: Client's stated needs, concerns, and goals
- **O (Objective)**: Factual observations, income/asset data, current benefits
- **A (Assessment)**: Social worker's professional assessment of eligibility, risks, and priorities
- **P (Plan)**: Specific action steps, referrals, follow-up schedule, client responsibilities

## 6. CLIENT-FRIENDLY SUMMARY LETTER
Write a plain-language letter to the client explaining:
- Which programs they likely qualify for
- What benefits to expect
- What they need to do next
- What documents to bring
- When to expect decisions
- Appeal rights if denied
Use accessible language (6th-grade reading level or below).

## 7. APPEAL TEMPLATE (if needed)
Generate a generic appeal letter template the client can use if any benefit is denied, including:
- Standard heading and format
- Facts section
- Grounds for appeal
- Supporting information section
- Signature block

## 8. FOLLOW-UP ACTION PLAN
Create a specific, time-bound action plan:
- Immediate steps (this week)
- Short-term steps (next 30 days)
- Follow-up appointments and deadlines
- Case manager responsibilities
- Client action items
- Escalation triggers

All sections should be professionally formatted, client-centered, and legally compliant with federal benefit program requirements.`,
      });
      setOutput(text);
    } catch (err) {
      setOutput(`Error: ${err instanceof Error ? err.message : String(err)}`);
    }
    setLoading(false);
  };

  const currentFields = SECTIONS[activeSection]?.fields || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0a0f] to-[#1a1a2e] text-white">
      <div className="max-w-6xl mx-auto p-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-purple-400 mb-1">Social Services Eligibility Screener & Case Notes</h1>
          <p className="text-gray-400 text-sm">Screen clients for multiple benefit programs and generate structured case documentation</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <div className="flex flex-wrap gap-2 mb-6">
              {SECTIONS.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setActiveSection(i)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSection === i ? "bg-purple-600 text-white" : "bg-[#1a1a2e] text-gray-400 hover:text-white border border-gray-700"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {currentFields.map((field) => (
                <div key={field.key}>
                  <label className="block text-xs text-gray-400 mb-1">
                    {field.label} {field.required && <span className="text-purple-400">*</span>}
                  </label>
                  {field.type === "textarea" ? (
                    <textarea
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none resize-y"
                      rows={4}
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  ) : field.type === "select" ? (
                    <select
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    >
                      <option value="">{field.placeholder}</option>
                      {field.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type="text"
                      className="w-full bg-[#1a1a2e] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:border-purple-500 focus:outline-none"
                      placeholder={field.placeholder}
                      value={formData[field.key] || ""}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setActiveSection((s) => Math.max(0, s - 1))}
                disabled={activeSection === 0}
                className="px-4 py-2 rounded-lg text-sm bg-gray-700 hover:bg-gray-600 disabled:opacity-30 transition-all"
              >
                ← Back
              </button>
              {activeSection < SECTIONS.length - 1 ? (
                <button
                  onClick={() => setActiveSection((s) => s + 1)}
                  className="px-4 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 transition-all"
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="px-6 py-2 rounded-lg text-sm bg-purple-600 hover:bg-purple-500 disabled:opacity-50 transition-all font-medium"
                >
                  {loading ? "Generating..." : "Generate Screening"}
                </button>
              )}
            </div>
          </div>

          <div className="bg-[#12122a] border border-purple-900/40 rounded-xl p-6">
            <h2 className="text-sm font-semibold text-purple-300 mb-4">Generated Screening Package</h2>
            {output ? (
              <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap text-gray-200 overflow-y-auto max-h-[600px]">
                {output}
              </div>
            ) : (
              <div className="text-gray-500 text-sm italic mt-8 text-center">
                Complete the form and click &quot;Generate Screening&quot; to produce a complete eligibility package.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
