'use client'

import { useState } from 'react'
import { FileText, Copy, Download, ChevronRight } from 'lucide-react'

const TEMPLATES = [
  {
    id: 'credentials',
    label: 'Credentials Email',
    icon: '🏆',
    category: 'Outreach',
    fields: ['owner_name', 'property_name', 'sender_name'],
    body: `Dear {{owner_name}},

Thank you for taking the time to speak with me regarding {{property_name}}.

As discussed, please find attached our firm credentials. Besen Hotel Advisory Group is one of the premier hotel investment sales advisory firms in the Northeast, having represented over $350M+ in hotel transactions encompassing 15,000+ keys.

Our team provides best-in-class advisory services including Broker Opinions of Value, market analysis, buyer targeting, and full transaction management.

I would welcome the opportunity to discuss how we can assist you in maximizing the value of your asset.

Best regards,
{{sender_name}}
Senior Director, Hotel Investment Sales
Besen Hotel Advisory Group`,
  },
  {
    id: 'bov_intro',
    label: 'BOV Introduction',
    icon: '📊',
    category: 'Outreach',
    fields: ['owner_name', 'property_name', 'sender_name'],
    body: `Dear {{owner_name}},

I hope this message finds you well. I am reaching out regarding {{property_name}}.

We have been tracking the performance and market position of your property and believe we can provide valuable insight into its current market value and positioning.

We would be pleased to prepare a complimentary Broker Opinion of Value for {{property_name}}. Our BOV would include:

- Income approach valuation (trailing-12 and forward-looking)
- Recent comparable sales analysis
- Market positioning and competitive set overview
- Preliminary buyer universe identification

This would be provided on a no-obligation basis for your internal planning purposes.

Would you have 15 minutes for a brief call this week?

Best regards,
{{sender_name}}`,
  },
  {
    id: 'nda',
    label: 'Confidentiality Agreement',
    icon: '🔒',
    category: 'Legal',
    fields: ['buyer_name', 'buyer_company', 'property_name', 'broker_name', 'date'],
    body: `CONFIDENTIALITY AND NON-DISCLOSURE AGREEMENT

Date: {{date}}
Property: {{property_name}}
Recipient: {{buyer_name}}, {{buyer_company}}
Broker: Besen Hotel Advisory Group ("Broker")

The Recipient acknowledges that Broker has provided or will provide certain confidential information regarding the above-referenced property.

1. CONFIDENTIALITY: Recipient agrees to maintain strict confidentiality of all information provided.

2. NON-CIRCUMVENTION: Recipient agrees not to contact the property owner, management, or any related parties directly without Broker's prior written consent.

3. TERM: This agreement shall remain in effect for a period of two (2) years from the date hereof.

4. RETURN OF MATERIALS: Upon request, Recipient shall return or destroy all confidential materials.

Agreed and Accepted:

_________________________
{{buyer_name}}
{{buyer_company}}
Date: {{date}}`,
  },
  {
    id: 'fee_agreement',
    label: 'Fee Agreement',
    icon: '📝',
    category: 'Legal',
    fields: ['owner_name', 'owner_company', 'property_name', 'fee_percent', 'broker_name', 'date'],
    body: `EXCLUSIVE BROKERAGE AGREEMENT

Date: {{date}}
Owner: {{owner_name}}, {{owner_company}} ("Owner")
Property: {{property_name}} ("Property")
Broker: Besen Hotel Advisory Group ("Broker")

1. ENGAGEMENT: Owner hereby engages Broker as the exclusive broker for the sale of the Property.

2. TERM: This agreement shall be effective for a period of twelve (12) months.

3. COMPENSATION: Owner agrees to pay Broker a commission of {{fee_percent}}% of the gross sale price at closing.

4. MARKETING: Broker shall prepare and distribute marketing materials, identify qualified buyers, and manage all aspects of the sales process.

5. PROTECTION PERIOD: For a period of six (6) months following expiration, if Property is sold to any buyer introduced during the term, commission shall be due.

Agreed:

_________________________
{{owner_name}}, {{owner_company}}

_________________________
{{broker_name}}, Besen Hotel Advisory Group`,
  },
  {
    id: 'loi',
    label: 'Letter of Intent',
    icon: '✉️',
    category: 'Transaction',
    fields: ['buyer_name', 'buyer_company', 'owner_name', 'property_name', 'purchase_price', 'deposit', 'dd_period', 'close_date', 'date'],
    body: `LETTER OF INTENT

Date: {{date}}
Re: {{property_name}}

Dear {{owner_name}},

{{buyer_name}} of {{buyer_company}} ("Buyer") hereby submits the following non-binding Letter of Intent for the acquisition of {{property_name}} ("Property"):

Purchase Price: {{purchase_price}}
Deposit: {{deposit}} (non-refundable after DD period)
Due Diligence: {{dd_period}} days from execution of PSA
Target Closing: {{close_date}}
Financing: [Cash / To be determined]

This LOI is non-binding and subject to execution of a mutually acceptable Purchase and Sale Agreement.

Sincerely,
{{buyer_name}}
{{buyer_company}}`,
  },
  {
    id: 'follow_up',
    label: 'Follow-Up Email',
    icon: '🔄',
    category: 'Outreach',
    fields: ['owner_name', 'property_name', 'last_contact', 'sender_name'],
    body: `Hi {{owner_name}},

I wanted to follow up on our {{last_contact}} conversation regarding {{property_name}}.

The market continues to show strong buyer interest for properties of this profile. We have several active qualified buyers in our network who could be a strong fit.

Would you have a few minutes to reconnect this week? Happy to share some recent comparable transactions that may be relevant to your planning.

Best,
{{sender_name}}`,
  },
]

export function DocGeneratorTab() {
  const [selected, setSelected] = useState<string | null>(null)
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({})
  const [copied, setCopied] = useState(false)

  const template = TEMPLATES.find(t => t.id === selected)
  const categories = [...new Set(TEMPLATES.map(t => t.category))]

  function getRendered(): string {
    if (!template) return ''
    let text = template.body
    template.fields.forEach(f => {
      const val = fieldValues[f] || `[${f.replace(/_/g, ' ')}]`
      text = text.replace(new RegExp(`\\{\\{${f}\\}\\}`, 'g'), val)
    })
    return text
  }

  function handleCopy() {
    navigator.clipboard.writeText(getRendered())
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Pre-fill sender name
  function selectTemplate(id: string) {
    setSelected(id)
    setFieldValues({ sender_name: 'Anudeep Gosal', broker_name: 'Anudeep Gosal', date: new Date().toLocaleDateString() })
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Template selector */}
      <div className="w-56 overflow-auto border-r border-border bg-bg-sidebar p-3">
        <div className="mb-2 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Templates
        </div>
        {categories.map(cat => (
          <div key={cat} className="mb-3">
            <div className="mb-1 text-[7px] uppercase tracking-wider text-text-ghost">{cat}</div>
            {TEMPLATES.filter(t => t.category === cat).map(t => (
              <button
                key={t.id}
                onClick={() => selectTemplate(t.id)}
                className={`mb-0.5 flex w-full items-center gap-2 rounded px-2 py-1.5 text-left transition ${
                  selected === t.id
                    ? 'border border-border-light bg-bg-tertiary'
                    : 'border border-transparent hover:bg-bg-tertiary'
                }`}
              >
                <span className="text-sm">{t.icon}</span>
                <span className="flex-1 text-2xs text-text-secondary">{t.label}</span>
                <ChevronRight size={10} className="text-text-invisible" />
              </button>
            ))}
          </div>
        ))}
      </div>

      {/* Editor */}
      <div className="flex flex-1 flex-col overflow-auto">
        {!template ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <div className="mb-2 text-2xl opacity-10">📄</div>
              <div className="text-2xs text-text-invisible">Select a template to start</div>
            </div>
          </div>
        ) : (
          <>
            {/* Field inputs */}
            <div className="border-b border-border bg-bg-secondary p-3">
              <div className="mb-2 flex items-center gap-2">
                <span className="text-base">{template.icon}</span>
                <span className="text-sm font-semibold text-text-secondary">{template.label}</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {template.fields.map(f => (
                  <div key={f}>
                    <label className="text-3xs capitalize text-text-invisible">
                      {f.replace(/_/g, ' ')}
                    </label>
                    <input
                      value={fieldValues[f] || ''}
                      onChange={e => setFieldValues(prev => ({ ...prev, [f]: e.target.value }))}
                      placeholder={f.replace(/_/g, ' ')}
                      className="mt-0.5 w-full rounded border border-border bg-bg-primary px-2 py-1.5 text-2xs text-text-dim outline-none focus:border-copper"
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Preview */}
            <div className="flex-1 overflow-auto p-4">
              <pre className="whitespace-pre-wrap rounded-md border border-border bg-bg-primary p-4 font-sans text-2xs leading-relaxed text-text-secondary">
                {getRendered()}
              </pre>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 border-t border-border bg-bg-secondary px-4 py-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 rounded border border-copper/20 bg-copper/10 px-3 py-1.5 text-2xs font-semibold text-copper transition hover:bg-copper/20"
              >
                <Copy size={11} />
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
              <button className="flex items-center gap-1 rounded border border-border px-3 py-1.5 text-2xs text-text-ghost transition hover:text-text-dim">
                <Download size={11} /> Export PDF
              </button>
              <div className="flex-1" />
              <span className="text-3xs text-text-invisible">
                {getRendered().split(/\s+/).length} words
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
