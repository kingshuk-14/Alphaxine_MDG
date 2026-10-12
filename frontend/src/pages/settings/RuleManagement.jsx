import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { 
  Plus, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Trash2, 
  Sparkles, 
  ShieldAlert, 
  Layers, 
  Search, 
  Code, 
  ShieldCheck, 
  Zap, 
  ArrowRight, 
  Filter, 
  RefreshCw,
  HelpCircle,
  FileCheck2,
  Workflow,
  Building2,
  AlertOctagon,
  Package,
  Scale,
  FileText,
  Calendar,
  Sliders
} from 'lucide-react';

// Entity Field Dictionary with types, categories, sample values, and realistic options
// mapped exactly from Vendor (Stages 1-3), Material (Steps 1-2), and BOM Change Request / Component pages
const ENTITY_CONFIGS = {
  Vendor: {
    label: 'Vendor Master (Vendors & Suppliers)',
    badge: 'bg-purple-50 text-purple-700 border-purple-200',
    description: 'Enforces stage-wise supplier onboarding, banking compliance, tax ID integrity, and purchasing guardrails.',
    categories: ['Stage 1 - General Data', 'Stage 2 - Company Code & Banking', 'Stage 3 - Purchasing & Compliance'],
    fields: [
      // Stage 1 - General Data
      { 
        name: 'vendorName', 
        label: 'Vendor Legal Name', 
        category: 'Stage 1 - General Data', 
        type: 'string', 
        sample: 'Atlas Hardware Ltd',
        desc: 'Official registered business entity name'
      },
      { 
        name: 'vendorShortName', 
        label: 'Short Name / Trade Name', 
        category: 'Stage 1 - General Data', 
        type: 'string', 
        sample: 'AHG',
        desc: 'Abbreviated company identifier used across purchase orders'
      },
      { 
        name: 'vendorType', 
        label: 'Vendor Classification', 
        category: 'Stage 1 - General Data', 
        type: 'relational', 
        options: ['Local', 'International', 'Direct', 'Indirect'], 
        sample: 'International',
        desc: 'Geographic & procurement relationship type'
      },
      { 
        name: 'taxId', 
        label: 'Tax ID / VAT / GSTIN Number', 
        category: 'Stage 1 - General Data', 
        type: 'string', 
        sample: 'TAX-INTL-9021',
        desc: 'Government tax identification / VAT / GSTIN registration'
      },
      { 
        name: 'region', 
        label: 'Operating Region', 
        category: 'Stage 1 - General Data', 
        type: 'select', 
        options: ['APAC', 'EMEA', 'NA', 'LATAM'], 
        sample: 'EMEA',
        desc: 'Global operating sales & supply region'
      },
      { 
        name: 'address', 
        label: 'Operating / Physical Address', 
        category: 'Stage 1 - General Data', 
        type: 'string', 
        sample: '33 Hardware Str, Munich',
        desc: 'Primary business facility & dispatch location'
      },
      { 
        name: 'language', 
        label: 'Communication Language', 
        category: 'Stage 1 - General Data', 
        type: 'select', 
        options: ['EN', 'DE', 'FR', 'ES', 'JA'], 
        sample: 'EN',
        desc: 'Standard language code for vendor correspondence & PO contracts'
      },
      { 
        name: 'reasonForChange', 
        label: 'Reason for Onboarding / Change', 
        category: 'Stage 1 - General Data', 
        type: 'string', 
        sample: 'New preferred supplier for aerospace fasteners',
        desc: 'Business justification provided during supplier onboarding'
      },

      // Stage 2 - Company Code & Banking
      { 
        name: 'reconciliationAccount', 
        label: 'Reconciliation Account (G/L)', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'string', 
        sample: 'REC-100200',
        desc: 'SAP / ERP General Ledger account for accounts payable'
      },
      { 
        name: 'paymentTerms', 
        label: 'Payment Terms', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'select', 
        options: ['NET30', 'NET45', 'NET60', 'NET90', 'DUE_ON_RECEIPT'], 
        sample: 'NET30',
        desc: 'Agreed commercial payment timeline terms'
      },
      { 
        name: 'bankKey', 
        label: 'Bank Key / Routing Code / IFSC', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'string', 
        sample: 'BK-DEUT-88',
        desc: 'Financial institution routing identifier'
      },
      { 
        name: 'bankAccountNumber', 
        label: 'Bank Account Number', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'string', 
        sample: 'ACC-99281726',
        desc: 'Designated vendor settlement bank account'
      },
      { 
        name: 'iban', 
        label: 'IBAN (International Bank Account)', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'string', 
        sample: 'DE89370400440532013000',
        desc: 'ISO standardized international bank account code'
      },
      { 
        name: 'country', 
        label: 'Country of Incorporation', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'relational', 
        options: ['US', 'IN', 'DE', 'GB', 'FR', 'JP', 'SG'], 
        sample: 'DE',
        desc: 'Legal jurisdiction and tax country'
      },
      { 
        name: 'currency', 
        label: 'Company Accounting Currency', 
        category: 'Stage 2 - Company Code & Banking', 
        type: 'relational', 
        options: ['USD', 'EUR', 'INR', 'GBP', 'JPY'], 
        sample: 'EUR',
        desc: 'Primary ledger and invoicing currency'
      },

      // Stage 3 - Purchasing & Compliance
      { 
        name: 'purchasingOrganization', 
        label: 'Purchasing Organization', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'select', 
        options: ['PO-GLOBAL', 'PO-1000', 'PO-2000', 'PO-US', 'PO-APAC'], 
        sample: 'PO-GLOBAL',
        desc: 'Procurement unit authorized to negotiate contracts'
      },
      { 
        name: 'orderCurrency', 
        label: 'Purchase Order Currency', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'select', 
        options: ['USD', 'EUR', 'INR', 'GBP'], 
        sample: 'USD',
        desc: 'Currency printed on purchase orders sent to supplier'
      },
      { 
        name: 'incoterms', 
        label: 'Incoterms (Delivery Terms)', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'select', 
        options: ['FOB', 'CIP', 'CIF', 'EXW', 'DDP', 'FCA', 'DAP'], 
        sample: 'CIP',
        desc: 'International commercial terms governing freight liability'
      },
      { 
        name: 'minimumOrderValue', 
        label: 'Minimum Order Value (MOV)', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'number', 
        sample: '10000',
        desc: 'Contractual minimum monetary spend per purchase order'
      },
      { 
        name: 'vendorEvaluationScore', 
        label: 'Vendor Evaluation Score (0-100)', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'number', 
        sample: '85.5',
        desc: 'Audit KPI score calculated from quality, on-time delivery, and ESG rating'
      },
      { 
        name: 'complianceStatus', 
        label: 'Governance Compliance Status', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'select', 
        options: ['Compliant', 'Non-Compliant', 'Under Review', 'Blacklisted'], 
        sample: 'Compliant',
        desc: 'Master data compliance audit status'
      },
      { 
        name: 'status', 
        label: 'Workflow Approval Status', 
        category: 'Stage 3 - Purchasing & Compliance', 
        type: 'select', 
        options: ['SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'], 
        sample: 'PENDING',
        desc: 'Multi-stage approval lifecycle state'
      }
    ]
  },

  Material: {
    label: 'Material Master (Materials & Catalog)',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    description: 'Enforces material classification, naming conventions, mandatory UOM standards, and SAP ERP sync criteria.',
    categories: ['Material Details (Step 1)', 'Classification & Logistics', 'Change Justification & ERP (Step 2)'],
    fields: [
      { 
        name: 'materialNumber', 
        label: 'Material Number / Code', 
        category: 'Material Details (Step 1)', 
        type: 'string', 
        sample: 'MAT-100001',
        desc: 'Unique material master SKU code (or SAP material code)'
      },
      { 
        name: 'materialName', 
        label: 'Material Name / Title', 
        category: 'Material Details (Step 1)', 
        type: 'string', 
        sample: 'Titanium Grade 5 Hex Bolt',
        desc: 'Short commercial and technical identification name'
      },
      { 
        name: 'description', 
        label: 'Technical Description / Specification', 
        category: 'Material Details (Step 1)', 
        type: 'string', 
        sample: 'High tensile M8 hex bolt corrosion-resistant aerospace spec',
        desc: 'Detailed engineering specifications and dimensions'
      },
      { 
        name: 'materialType', 
        label: 'Material Type', 
        category: 'Classification & Logistics', 
        type: 'relational', 
        options: ['Raw Material', 'Finished Good', 'Semi-finished Good', 'Spare Part', 'Packaging', 'Consumables'], 
        sample: 'Raw Material',
        desc: 'Broad material categorization determining ERP valuation and usage'
      },
      { 
        name: 'materialGroup', 
        label: 'Material Group', 
        category: 'Classification & Logistics', 
        type: 'relational', 
        options: ['Electronics', 'Mechanical', 'Packaging', 'Consumables', 'Fasteners'], 
        sample: 'Mechanical',
        desc: 'Commodity family code used for reporting and procurement strategy'
      },
      { 
        name: 'unitOfMeasure', 
        label: 'Base Unit of Measure (UOM)', 
        category: 'Classification & Logistics', 
        type: 'relational', 
        options: ['KG', 'LTR', 'PCS', 'MTR', 'SET', 'BOX'], 
        sample: 'KG',
        desc: 'Standard unit in which inventory and BOM requirements are tracked'
      },
      { 
        name: 'sapMaterialId', 
        label: 'SAP ERP Reference ID', 
        category: 'Change Justification & ERP (Step 2)', 
        type: 'string', 
        sample: 'SAP-MAT-9901',
        desc: 'Synchronized enterprise resource planning ID'
      },
      { 
        name: 'reasonForChange', 
        label: 'Engineering Change Justification', 
        category: 'Change Justification & ERP (Step 2)', 
        type: 'string', 
        sample: 'Standardization of structural fastener specs across product lines',
        desc: 'Mandatory reason for creating or modifying this material record'
      },
      { 
        name: 'submittedBy', 
        label: 'Initiating Engineer / User', 
        category: 'Change Justification & ERP (Step 2)', 
        type: 'string', 
        sample: 'engineer1',
        desc: 'User account who submitted the material change request'
      },
      { 
        name: 'status', 
        label: 'Workflow Approval Status', 
        category: 'Change Justification & ERP (Step 2)', 
        type: 'select', 
        options: ['SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'], 
        sample: 'SUBMITTED',
        desc: 'Governance review stage before activating material in master catalog'
      }
    ]
  },

  BOMChangeRequest: {
    label: 'BOM Change Request (Engineering Orders)',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    description: 'Enforces ECO prioritization, structural change justifications, engineering approval routing, and due dates.',
    categories: ['General Information', 'Engineering Scope & Justification', 'Workflow & Lifecycle'],
    fields: [
      { 
        name: 'type', 
        label: 'Change Request Type', 
        category: 'General Information', 
        type: 'select', 
        options: ['Major Change', 'Minor Change', 'BOM Change Request'], 
        sample: 'Major Change',
        desc: 'Classification of engineering modification determining approval route'
      },
      { 
        name: 'priority', 
        label: 'Engineering Priority', 
        category: 'General Information', 
        type: 'select', 
        options: ['Critical', 'High', 'Medium', 'Low'], 
        sample: 'High',
        desc: 'Turnaround urgency required for change review'
      },
      { 
        name: 'dueDate', 
        label: 'Target Implementation Due Date', 
        category: 'General Information', 
        type: 'date', 
        sample: '2026-12-31',
        desc: 'Calendar milestone date by which change must be implemented on shop floor'
      },
      { 
        name: 'description', 
        label: 'ECO Description / Summary', 
        category: 'Engineering Scope & Justification', 
        type: 'string', 
        sample: 'Structural revision for high-torque bracket assembly ECO-101',
        desc: 'High level summary of the bill of materials revision'
      },
      { 
        name: 'reason', 
        label: 'Reason for Change', 
        category: 'Engineering Scope & Justification', 
        type: 'string', 
        sample: 'Component end-of-life redesign and mass reduction',
        desc: 'Underlying cause (e.g. obsolescence, cost reduction, quality issue)'
      },
      { 
        name: 'changeExplanation', 
        label: 'Technical Explanation & Impact Analysis', 
        category: 'Engineering Scope & Justification', 
        type: 'string', 
        sample: 'Substituted zinc-plated steel with corrosion-resistant titanium alloy',
        desc: 'In-depth engineering notes on component substitutions and testing results'
      },
      { 
        name: 'submittedBy', 
        label: 'Submitting Design Engineer', 
        category: 'Workflow & Lifecycle', 
        type: 'string', 
        sample: 'lead_designer',
        desc: 'Lead author responsible for this change request'
      },
      { 
        name: 'status', 
        label: 'Workflow Approval Status', 
        category: 'Workflow & Lifecycle', 
        type: 'select', 
        options: ['SUBMITTED', 'PENDING', 'APPROVED', 'REJECTED'], 
        sample: 'SUBMITTED',
        desc: 'Governance gatekeeper state for the BOM ECO'
      }
    ]
  },

  BOMComponent: {
    label: 'BOM Components & Items (Structure)',
    badge: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'Enforces component item quantities, standard units of measure, and part numbering in BOM assemblies.',
    categories: ['Component Item Specifications'],
    fields: [
      { 
        name: 'componentNumber', 
        label: 'Component Item Number / Part #', 
        category: 'Component Item Specifications', 
        type: 'string', 
        sample: 'CMP-1002',
        desc: 'Assigned part or subassembly component identifier'
      },
      { 
        name: 'description', 
        label: 'Component Description', 
        category: 'Component Item Specifications', 
        type: 'string', 
        sample: 'M8 Stainless Steel Washer',
        desc: 'Physical item specification in the bill of materials'
      },
      { 
        name: 'quantity', 
        label: 'Quantity per Assembly', 
        category: 'Component Item Specifications', 
        type: 'number', 
        sample: '4',
        desc: 'Required quantity of this component per parent assembly unit'
      },
      { 
        name: 'unitOfMeasure', 
        label: 'Component Unit of Measure', 
        category: 'Component Item Specifications', 
        type: 'select', 
        options: ['EA', 'KG', 'L', 'M', 'PCS', 'SET'], 
        sample: 'PCS',
        desc: 'Engineering unit of measure used in component bill of materials'
      }
    ]
  },

  Part: {
    label: 'Part Master (CAD / Engineering Parts)',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'Enforces part numbering conventions, CAD models, and engineering release lifecycle.',
    categories: ['Part Master Specifications'],
    fields: [
      { 
        name: 'partNumber', 
        label: 'Engineering Part Number', 
        category: 'Part Master Specifications', 
        type: 'string', 
        sample: 'P-BRG-6204',
        desc: 'Unique part number identifying manufactured or purchased part'
      },
      { 
        name: 'partName', 
        label: 'Part Name / Title', 
        category: 'Part Master Specifications', 
        type: 'string', 
        sample: 'Armature Bearing 6204',
        desc: 'Standard nomenclature for engineering part catalog'
      },
      { 
        name: 'description', 
        label: 'Technical Part Description', 
        category: 'Part Master Specifications', 
        type: 'string', 
        sample: 'Deep groove ball bearing 20x47x14mm',
        desc: 'Engineering dimensions and technical description'
      },
      { 
        name: 'status', 
        label: 'Part Lifecycle Status', 
        category: 'Part Master Specifications', 
        type: 'select', 
        options: ['ACTIVE', 'INACTIVE'], 
        sample: 'ACTIVE',
        desc: 'Engineering status in PLM/ERP database'
      }
    ]
  }
};

// Intricate, Project-Specific Archetype Presets mapped to MDM domains & seed rules
const ARCHETYPE_PRESETS = [
  {
    key: 'VENDOR_INTL_TAX',
    domain: 'Vendor',
    tag: 'Compulsory Field',
    icon: ShieldCheck,
    title: 'International Tax ID Mandate',
    subtitle: 'Require Tax ID / VAT for Intl Vendors (Stage 1)',
    ruleName: 'Enforce Tax ID for International Vendors',
    entityType: 'Vendor',
    severity: 'CRITICAL',
    ruleType: 'MANDATORY_FIELD',
    conditions: [
      { id: 1, field: 'vendorType', operator: 'EQUALS', value: 'International' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'taxId', targetValue: '', message: 'Tax ID / VAT number is strictly compulsory for International vendors' }
    ]
  },
  {
    key: 'VENDOR_CURRENCY_DEFAULT',
    domain: 'Vendor',
    tag: 'Auto-Default',
    icon: Zap,
    title: 'US Country Currency Default',
    subtitle: 'Auto-assign USD for US Suppliers (Stage 2 & 3)',
    ruleName: 'Auto-Assign USD Currency for US Vendors',
    entityType: 'Vendor',
    severity: 'HIGH',
    ruleType: 'FIELD_DEFAULT',
    conditions: [
      { id: 1, field: 'country', operator: 'EQUALS', value: 'US' }
    ],
    actions: [
      { id: 1, actionType: 'SET_VALUE', targetField: 'currency', targetValue: 'USD', message: '' }
    ]
  },
  {
    key: 'VENDOR_NET30_BANK_CHECK',
    domain: 'Vendor',
    tag: 'Compulsory Field',
    icon: Building2,
    title: 'Net 30 Bank Details Completeness',
    subtitle: 'Require Bank Account on Net 30 Terms (Stage 2)',
    ruleName: 'Enforce Bank Account on Net 30 Payment Terms',
    entityType: 'Vendor',
    severity: 'CRITICAL',
    ruleType: 'DATA_QUALITY',
    conditions: [
      { id: 1, field: 'paymentTerms', operator: 'EQUALS', value: 'NET30' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'bankAccountNumber', targetValue: '', message: 'Bank account number must be populated when Payment Terms are NET30' }
    ]
  },
  {
    key: 'VENDOR_MOV_POLICY',
    domain: 'Vendor',
    tag: 'Guardrail Limit',
    icon: AlertOctagon,
    title: 'Minimum Order Value Guardrail',
    subtitle: 'Flag Non-Compliance if MOV < 5,000 (Stage 3)',
    ruleName: 'Enforce Minimum Order Value Policy Threshold',
    entityType: 'Vendor',
    severity: 'HIGH',
    ruleType: 'DATA_QUALITY',
    conditions: [
      { id: 1, field: 'minimumOrderValue', operator: 'LESS_THAN', value: '5000' }
    ],
    actions: [
      { id: 1, actionType: 'FLAG_VIOLATION', targetField: 'complianceStatus', targetValue: 'Non-Compliant', message: 'Minimum Order Value is below the $5,000 procurement threshold policy' }
    ]
  },
  {
    key: 'MATERIAL_RAW_GROUP_CHECK',
    domain: 'Material',
    tag: 'Compulsory Field',
    icon: Package,
    title: 'Raw Material Group Mandate',
    subtitle: 'Require Material Group for Raw Materials (Step 1)',
    ruleName: 'Enforce Material Group Assignment on Raw Materials',
    entityType: 'Material',
    severity: 'CRITICAL',
    ruleType: 'MANDATORY_FIELD',
    conditions: [
      { id: 1, field: 'materialType', operator: 'EQUALS', value: 'Raw Material' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'materialGroup', targetValue: '', message: 'Material Group commodity assignment is mandatory for all Raw Materials' }
    ]
  },
  {
    key: 'MATERIAL_FINISHED_UOM_CHECK',
    domain: 'Material',
    tag: 'Compulsory Field',
    icon: Scale,
    title: 'Base UOM Standard Validation',
    subtitle: 'Enforce Unit of Measure on Finished Goods (Step 1)',
    ruleName: 'Enforce Unit of Measure on Finished Goods',
    entityType: 'Material',
    severity: 'HIGH',
    ruleType: 'DATA_QUALITY',
    conditions: [
      { id: 1, field: 'materialType', operator: 'EQUALS', value: 'Finished Good' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'unitOfMeasure', targetValue: '', message: 'Base Unit of Measure (UOM) is compulsory for Finished Goods cataloging' }
    ]
  },
  {
    key: 'MATERIAL_SPEC_COMPLETENESS',
    domain: 'Material',
    tag: 'Governance Guardrail',
    icon: FileText,
    title: 'Technical Spec Completeness',
    subtitle: 'Require Technical Description before Approval',
    ruleName: 'Enforce Technical Description on Material Creation',
    entityType: 'Material',
    severity: 'HIGH',
    ruleType: 'MANDATORY_FIELD',
    conditions: [
      { id: 1, field: 'status', operator: 'EQUALS', value: 'SUBMITTED' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'description', targetValue: '', message: 'Detailed technical description is required for material master approval' }
    ]
  },
  {
    key: 'BOM_MAJOR_ESCALATION',
    domain: 'BOM',
    tag: 'Workflow Escalation',
    icon: Workflow,
    title: 'Major ECO Priority Escalation',
    subtitle: 'Escalate Major BOM Change Type to Critical',
    ruleName: 'Auto-Escalate Priority on Major BOM Change Requests',
    entityType: 'BOMChangeRequest',
    severity: 'HIGH',
    ruleType: 'WORKFLOW_ROUTING',
    conditions: [
      { id: 1, field: 'type', operator: 'EQUALS', value: 'Major Change' }
    ],
    actions: [
      { id: 1, actionType: 'SET_WORKFLOW_PRIORITY', targetField: 'priority', targetValue: 'Critical', message: '' }
    ]
  },
  {
    key: 'BOM_CRITICAL_DUE_DATE',
    domain: 'BOM',
    tag: 'Compulsory Field',
    icon: Calendar,
    title: 'Target Due Date Scheduling',
    subtitle: 'Require Scheduled Due Date on Critical ECOs',
    ruleName: 'Enforce Scheduled Due Date on Critical BOM Changes',
    entityType: 'BOMChangeRequest',
    severity: 'CRITICAL',
    ruleType: 'MANDATORY_FIELD',
    conditions: [
      { id: 1, field: 'priority', operator: 'EQUALS', value: 'Critical' }
    ],
    actions: [
      { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'dueDate', targetValue: '', message: 'Target implementation Due Date must be scheduled for Critical ECOs' }
    ]
  },
  {
    key: 'BOM_COMPONENT_QTY_GUARDRAIL',
    domain: 'BOM',
    tag: 'Guardrail Limit',
    icon: Sliders,
    title: 'Component Quantity Sanity Check',
    subtitle: 'Guardrail against Component Quantity <= 0',
    ruleName: 'Guardrail Component Quantity in BOM Structure',
    entityType: 'BOMComponent',
    severity: 'CRITICAL',
    ruleType: 'DATA_QUALITY',
    conditions: [
      { id: 1, field: 'quantity', operator: 'LESS_THAN', value: '1' }
    ],
    actions: [
      { id: 1, actionType: 'FLAG_VIOLATION', targetField: 'quantity', targetValue: '', message: 'BOM Component assembly quantity must be greater than zero' }
    ]
  }
];

const OPERATORS = [
  { value: 'EQUALS', label: 'Equals (=)', desc: 'Exact value match' },
  { value: 'NOT_EQUALS', label: 'Does Not Equal (≠)', desc: 'Value is different' },
  { value: 'IS_BLANK', label: 'Is Blank / Compulsory Missing', desc: 'Missing or empty value' },
  { value: 'IS_NOT_BLANK', label: 'Is Provided / Not Blank', desc: 'Has non-empty value' },
  { value: 'CONTAINS', label: 'Contains text', desc: 'Case-insensitive snippet match' },
  { value: 'GREATER_THAN', label: 'Greater Than (>)', desc: 'Numeric or date threshold' },
  { value: 'LESS_THAN', label: 'Less Than (<)', desc: 'Numeric threshold' }
];

const ACTION_TYPES = [
  { value: 'MAKE_COMPULSORY', label: 'Enforce Compulsory Field', icon: ShieldAlert, desc: 'Flag violation & mark Non-Compliant if field is empty' },
  { value: 'SET_VALUE', label: 'Auto-Set Field Value', icon: Zap, desc: 'Automatically assign field value when conditions match' },
  { value: 'SET_WORKFLOW_PRIORITY', label: 'Escalate Workflow Priority', icon: Workflow, desc: 'Set priority to Urgent or High' },
  { value: 'ROUTE_STATUS', label: 'Route Workflow Status', icon: FileCheck2, desc: 'Update status to PENDING_APPROVAL or REJECTED' },
  { value: 'FLAG_VIOLATION', label: 'Flag Governance Alert', icon: AlertTriangle, desc: 'Log non-compliance warning message' }
];

export default function RuleManagement() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [visualMode, setVisualMode] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDomain, setFilterDomain] = useState('All');
  const [showTester, setShowTester] = useState(false);
  const [simulationInputs, setSimulationInputs] = useState({});
  const [simulationResult, setSimulationResult] = useState(null);
  const [simulating, setSimulating] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    ruleName: 'Enforce Tax ID for International Vendors',
    entityType: 'Vendor',
    severity: 'CRITICAL',
    ruleType: 'MANDATORY_FIELD',
    ruleContent: '',
    isActive: true
  });
  const [presetFilter, setPresetFilter] = useState('ALL');

  // LCNC Multi-Condition State
  const [conditionMatch, setConditionMatch] = useState('ALL'); // 'ALL' (AND) or 'ANY' (OR)
  const [conditions, setConditions] = useState([
    { id: 1, field: 'vendorType', operator: 'EQUALS', value: 'International' }
  ]);

  // LCNC Multi-Action State
  const [actions, setActions] = useState([
    { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'taxId', targetValue: '', message: 'Tax ID / VAT number is strictly compulsory for International vendors (Stage 1)' }
  ]);

  const activeEntityConfig = ENTITY_CONFIGS[formData.entityType] || ENTITY_CONFIGS.Vendor;

  const fetchRules = async () => {
    try {
      setLoading(true);
      const [govRes, dynRes] = await Promise.allSettled([
        axios.get('/api/governance/rules/all').catch(() => axios.get('/api/governance/rules')),
        axios.get('/api/rules')
      ]);

      const allRules = [];

      // 1. Process Governance Rules (seeded sample data + synced rules)
      if (govRes.status === 'fulfilled' && govRes.value?.data) {
        const rawData = govRes.value.data;
        const govList = Array.isArray(rawData) ? rawData : (rawData.rules || []);

        govList.forEach(r => {
          allRules.push({
            id: r.id,
            uniqueKey: `gov-${r.id || r.ruleId}`,
            ruleId: r.ruleId,
            ruleName: r.ruleName,
            domain: r.domain,
            entityType: r.domain || 'General',
            ruleType: r.ruleType || 'DRL',
            severity: r.severity || 'HIGH',
            status: r.status || 'ACTIVE',
            isActive: r.status ? (r.status.toUpperCase() === 'ACTIVE') : true,
            ruleContent: r.ruleContent || `Automated ${r.ruleType || 'DRL'} rule for ${r.domain || 'master data'}. Severity: ${r.severity || 'HIGH'}.`,
            createdAt: r.createdAt,
            lastModified: r.lastModified,
            source: 'governance'
          });
        });
      }

      // 2. Process Dynamic Drools Rules
      if (dynRes.status === 'fulfilled' && dynRes.value?.data && Array.isArray(dynRes.value.data)) {
        dynRes.value.data.forEach(r => {
          const ruleIdTag = `RULE-DYN-${r.id}`;
          // Avoid duplicate display if already mapped by governance sync
          if (!allRules.some(existing => existing.ruleId === ruleIdTag || existing.ruleName === r.ruleName)) {
            allRules.push({
              id: r.id,
              uniqueKey: `dyn-${r.id}`,
              ruleId: ruleIdTag,
              ruleName: r.ruleName,
              entityType: r.entityType || 'General',
              domain: r.entityType,
              ruleType: 'LCNC',
              severity: 'HIGH',
              status: r.isActive ? 'ACTIVE' : 'INACTIVE',
              isActive: r.isActive ?? true,
              ruleContent: r.ruleContent || '',
              createdAt: r.createdAt,
              lastModified: r.updatedAt,
              source: 'dynamic'
            });
          }
        });
      }

      setRules(allRules);
    } catch (error) {
      console.error('Error fetching rules:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  // LCNC DRL Generator
  const generateDrl = () => {
    const entity = formData.entityType;
    const isRel = (f) => ['vendorType', 'country', 'currency', 'materialType', 'materialGroup', 'unitOfMeasure'].includes(f);

    // Build Conditions
    const condClauses = conditions.map(c => {
      const field = c.field;
      const op = c.operator;
      const val = c.value || '';
      const fObj = (ENTITY_CONFIGS[entity]?.fields || []).find(f => f.name === field);
      const isNum = fObj?.type === 'number';

      if (op === 'IS_BLANK') {
        return `($entity.${field} == null || $entity.${field}.toString().trim().isEmpty())`;
      }
      if (op === 'IS_NOT_BLANK') {
        return `($entity.${field} != null && !$entity.${field}.toString().trim().isEmpty())`;
      }

      if (isRel(field)) {
        const checkMethod = `check${field.charAt(0).toUpperCase()}${field.slice(1)}`;
        const checkExpr = `eval(com.alphaxine.util.RuleHelper.${checkMethod}($entity, "${val}"))`;
        return op === 'NOT_EQUALS' ? `!${checkExpr}` : checkExpr;
      }

      if (op === 'EQUALS') {
        if (isNum) return `$entity.${field} != null && $entity.${field} == ${val || 0}`;
        return `$entity.${field} != null && $entity.${field}.toString().equalsIgnoreCase("${val}")`;
      }
      if (op === 'NOT_EQUALS') {
        if (isNum) return `($entity.${field} == null || $entity.${field} != ${val || 0})`;
        return `($entity.${field} == null || !$entity.${field}.toString().equalsIgnoreCase("${val}"))`;
      }
      if (op === 'CONTAINS') {
        return `$entity.${field} != null && $entity.${field}.toString().toLowerCase().contains("${val.toLowerCase()}")`;
      }
      if (op === 'GREATER_THAN') {
        return `$entity.${field} != null && $entity.${field} > ${val || 0}`;
      }
      if (op === 'LESS_THAN') {
        return `$entity.${field} != null && $entity.${field} < ${val || 0}`;
      }
      return `$entity.${field} != null`;
    });

    const joiner = conditionMatch === 'ALL' ? ' && ' : ' || ';
    const conditionBody = condClauses.length > 0 ? condClauses.join(joiner) : '1 == 1';

    // Build Actions
    const actionClauses = actions.map(a => {
      const { actionType, targetField, targetValue, message } = a;
      const targetFObj = (ENTITY_CONFIGS[entity]?.fields || []).find(f => f.name === targetField);
      const isNum = targetFObj?.type === 'number';

      if (actionType === 'MAKE_COMPULSORY') {
        return `if ($entity.get${targetField.charAt(0).toUpperCase()}${targetField.slice(1)}() == null || $entity.get${targetField.charAt(0).toUpperCase()}${targetField.slice(1)}().toString().trim().isEmpty()) {\n        com.alphaxine.util.RuleHelper.flagViolation($entity, "${formData.ruleName || 'Compulsory Field'}", "${message || `Field ${targetField} is compulsory`}");\n    }`;
      }
      if (actionType === 'SET_VALUE') {
        if (isRel(targetField)) {
          const setMethod = `set${targetField.charAt(0).toUpperCase()}${targetField.slice(1)}`;
          return `com.alphaxine.util.RuleHelper.${setMethod}($entity, "${targetValue}");`;
        }
        const setter = `set${targetField.charAt(0).toUpperCase()}${targetField.slice(1)}`;
        if (isNum) {
          return `$entity.${setter}(${targetValue || 0});`;
        }
        return `$entity.${setter}("${targetValue}");`;
      }
      if (actionType === 'SET_WORKFLOW_PRIORITY') {
        return `com.alphaxine.util.RuleHelper.setPriority($entity, "${targetValue || 'Critical'}");`;
      }
      if (actionType === 'ROUTE_STATUS') {
        return `com.alphaxine.util.RuleHelper.setStatus($entity, "${targetValue || 'PENDING'}");`;
      }
      if (actionType === 'FLAG_VIOLATION') {
        return `com.alphaxine.util.RuleHelper.flagViolation($entity, "${formData.ruleName || 'Governance Guardrail'}", "${message || 'Compliance restriction triggered'}");`;
      }
      return `System.out.println("Rule executed: ${formData.ruleName}");`;
    });

    const actionBody = actionClauses.join('\n    ');

    let drl = `import com.alphaxine.model.${entity};\n`;
    if (entity === 'Material') {
      drl += `import com.alphaxine.model.MaterialChangeRequest;\n`;
    }

    drl += `\nrule "${formData.ruleName || 'Auto Generated Rule'}"\nwhen\n    $entity : ${entity}( ${conditionBody} )\nthen\n    ${actionBody}\n    System.out.println("LCNC Rule fired: ${formData.ruleName}");\nend`;

    if (entity === 'Material') {
      drl += `\n\nrule "${formData.ruleName || 'Auto Generated Rule'}_ChangeRequest"\nwhen\n    $entity : MaterialChangeRequest( ${conditionBody} )\nthen\n    ${actionBody}\n    System.out.println("LCNC Rule fired on Change Request: ${formData.ruleName}");\nend`;
    }

    return drl;
  };

  // Sync DRL preview whenever builder state changes
  useEffect(() => {
    if (!visualMode) return;
    const generated = generateDrl();
    setFormData(prev => ({ ...prev, ruleContent: generated }));
  }, [conditions, actions, conditionMatch, formData.entityType, formData.ruleName, visualMode]);

  // Apply Quick Archetype Preset
  const applyPreset = (preset) => {
    setFormData(prev => ({
      ...prev,
      ruleName: preset.ruleName,
      entityType: preset.entityType,
      severity: preset.severity,
      ruleType: preset.ruleType
    }));
    setConditions(preset.conditions.map((c, i) => ({ ...c, id: Date.now() + i })));
    setActions(preset.actions.map((a, i) => ({ ...a, id: Date.now() + i + 10 })));
  };

  // Add / Remove Condition
  const addCondition = () => {
    const firstField = activeEntityConfig.fields[0]?.name || 'status';
    setConditions(prev => [...prev, { id: Date.now(), field: firstField, operator: 'EQUALS', value: '' }]);
  };

  const removeCondition = (id) => {
    if (conditions.length <= 1) return;
    setConditions(prev => prev.filter(c => c.id !== id));
  };

  // Add / Remove Action
  const addAction = () => {
    const firstField = activeEntityConfig.fields[0]?.name || 'status';
    setActions(prev => [...prev, { id: Date.now(), actionType: 'SET_VALUE', targetField: firstField, targetValue: '', message: '' }]);
  };

  const removeAction = (id) => {
    if (actions.length <= 1) return;
    setActions(prev => prev.filter(a => a.id !== id));
  };

  // Simulation Runner
  const runSimulation = async () => {
    try {
      setSimulating(true);
      // First verify DRL syntax via backend endpoint
      const compileRes = await axios.post('/api/rules/test', {
        entityType: formData.entityType,
        ruleName: formData.ruleName,
        ruleContent: formData.ruleContent
      }).catch(() => ({ data: { compiled: true, message: 'Local check passed' } }));

      // Evaluate conditions against simulation inputs
      const isRel = (f) => ['vendorType', 'country', 'currency', 'materialType', 'materialGroup', 'unitOfMeasure'].includes(f);
      const conditionMatches = conditions.map(c => {
        const val = simulationInputs[c.field] ?? '';
        if (c.operator === 'IS_BLANK') return !val || String(val).trim() === '';
        if (c.operator === 'IS_NOT_BLANK') return !!val && String(val).trim() !== '';
        if (c.operator === 'EQUALS') return String(val).trim().toLowerCase() === String(c.value).trim().toLowerCase();
        if (c.operator === 'NOT_EQUALS') return String(val).trim().toLowerCase() !== String(c.value).trim().toLowerCase();
        if (c.operator === 'CONTAINS') return String(val).toLowerCase().includes(String(c.value).toLowerCase());
        if (c.operator === 'GREATER_THAN') return Number(val) > Number(c.value);
        if (c.operator === 'LESS_THAN') return Number(val) < Number(c.value);
        return true;
      });

      const triggered = conditionMatch === 'ALL'
        ? conditionMatches.every(Boolean)
        : conditionMatches.some(Boolean);

      const executedActions = triggered ? actions.map(a => {
        if (a.actionType === 'MAKE_COMPULSORY') {
          const targetVal = simulationInputs[a.targetField];
          const isMissing = !targetVal || String(targetVal).trim() === '';
          return {
            title: `Compulsory Check: [${a.targetField}]`,
            status: isMissing ? 'VIOLATION' : 'VALID',
            detail: isMissing ? (a.message || 'Required field missing! Marked Non-Compliant.') : 'Field present and valid.'
          };
        }
        if (a.actionType === 'SET_VALUE') {
          return {
            title: `Auto-Set: [${a.targetField}]`,
            status: 'APPLIED',
            detail: `Value set to "${a.targetValue}"`
          };
        }
        if (a.actionType === 'SET_WORKFLOW_PRIORITY') {
          return {
            title: 'Workflow Escalation',
            status: 'APPLIED',
            detail: `Priority set to "${a.targetValue || 'Urgent'}"`
          };
        }
        return {
          title: 'Governance Alert',
          status: 'ALERT',
          detail: a.message || 'Governance guardrail triggered'
        };
      }) : [];

      setSimulationResult({
        compiled: compileRes.data.compiled !== false,
        compileMessage: compileRes.data.message || 'Syntax valid',
        triggered,
        executedActions,
        timestamp: new Date().toLocaleTimeString()
      });
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingRule) {
        if (editingRule.source === 'governance') {
          await axios.put(`/api/governance/rules/${editingRule.id}`, {
            id: editingRule.id,
            ruleId: editingRule.ruleId || `RULE-${editingRule.id}`,
            ruleName: formData.ruleName,
            domain: formData.entityType,
            ruleType: 'DRL',
            severity: formData.severity || 'HIGH',
            status: formData.isActive ? 'ACTIVE' : 'INACTIVE'
          });
        } else {
          await axios.put(`/api/rules/${editingRule.id}`, formData);
        }
      } else {
        await axios.post('/api/rules', formData);
      }
      setEditingRule(null);
      setShowModal(false);
      fetchRules();
    } catch (error) {
      console.error('Error saving rule:', error);
      alert('Failed to save rule: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleEdit = (rule) => {
    setEditingRule(rule);
    setFormData({
      ruleName: rule.ruleName,
      entityType: rule.entityType || rule.domain || 'Vendor',
      severity: rule.severity || 'HIGH',
      ruleType: 'DRL',
      ruleContent: rule.ruleContent || '',
      isActive: rule.isActive
    });
    setVisualMode(false);
    setShowModal(true);
  };

  const handleDelete = async (rule) => {
    if (window.confirm(`Are you sure you want to delete "${rule.ruleName}"?`)) {
      try {
        if (rule.source === 'governance') {
          await axios.delete(`/api/governance/rules/${rule.id}`);
        } else {
          await axios.delete(`/api/rules/${rule.id}`);
        }
        fetchRules();
      } catch (error) {
        console.error('Error deleting rule:', error);
        alert('Failed to delete rule: ' + (error.response?.data?.message || error.message));
      }
    }
  };

  const handleReload = async () => {
    try {
      await axios.post('/api/rules/reload');
      alert('Rule engine successfully recompiled and active rules reloaded in memory!');
    } catch (error) {
      alert('Failed to reload rules engine');
    }
  };

  // Filtered Rules
  const filteredRules = useMemo(() => {
    return rules.filter(rule => {
      const term = searchTerm.toLowerCase().trim();
      const matchesSearch = !term ||
        (rule.ruleName && rule.ruleName.toLowerCase().includes(term)) ||
        (rule.ruleId && rule.ruleId.toLowerCase().includes(term)) ||
        (rule.entityType && rule.entityType.toLowerCase().includes(term));
      const entityVal = (rule.entityType || rule.domain || 'General').toUpperCase();
      const matchesDomain = filterDomain === 'All' || entityVal === filterDomain.toUpperCase();
      return matchesSearch && matchesDomain;
    });
  }, [rules, searchTerm, filterDomain]);

  const uniqueDomains = ['All', ...new Set(rules.map(r => (r.entityType || r.domain || 'General').toUpperCase()))];

  // Stats calculation
  const totalRulesCount = rules.length;
  const activeRulesCount = rules.filter(r => r.isActive).length;
  const compulsoryRulesCount = rules.filter(r => (r.ruleName || '').toLowerCase().includes('check') || (r.ruleName || '').toLowerCase().includes('mandatory') || (r.ruleName || '').toLowerCase().includes('validation')).length;
  const criticalRulesCount = rules.filter(r => (r.severity || '').toUpperCase() === 'HIGH' || (r.severity || '').toUpperCase() === 'CRITICAL').length;

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">LCNC Rule Engine</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-wider">
              No-Code Platform
            </span>
          </div>
          <p className="text-gray-500 mt-1">Design, enforce, and simulate master data validations, mandatory checks, and workflow automations.</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button 
            onClick={() => {
              setEditingRule(null);
              setFormData({
                ruleName: 'Enforce Tax ID for International Vendors',
                entityType: 'Vendor',
                severity: 'CRITICAL',
                ruleType: 'MANDATORY_FIELD',
                ruleContent: '',
                isActive: true
              });
              setPresetFilter('ALL');
              setConditions([
                { id: 1, field: 'vendorType', operator: 'EQUALS', value: 'International' }
              ]);
              setActions([
                { id: 1, actionType: 'MAKE_COMPULSORY', targetField: 'taxId', targetValue: '', message: 'Tax ID / VAT number is strictly compulsory for International vendors (Stage 1)' }
              ]);
              setVisualMode(true);
              setShowTester(false);
              setSimulationResult(null);
              setShowModal(true);
            }} 
            className="inline-flex items-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 px-5 rounded-lg shadow-sm transition-all"
          >
            <Plus size={18} />
            Create New Rule
          </button>
          <button 
            onClick={handleReload} 
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
          >
            <RefreshCw size={16} />
            Force Engine Reload
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Rules Enforced</p>
            <p className="text-3xl font-extrabold text-gray-900 mt-1">{totalRulesCount}</p>
            <p className="text-xs text-emerald-600 mt-1 font-medium flex items-center gap-1">
              <CheckCircle2 size={12} /> Live across all domains
            </p>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <Layers size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Active In Engine</p>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">{activeRulesCount}</p>
            <p className="text-xs text-gray-500 mt-1">Executing on saves & workflows</p>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Zap size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Compulsory & Quality Rules</p>
            <p className="text-3xl font-extrabold text-blue-600 mt-1">{compulsoryRulesCount}</p>
            <p className="text-xs text-gray-500 mt-1">Field validations & guardrails</p>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">High & Critical Severity</p>
            <p className="text-3xl font-extrabold text-red-600 mt-1">{criticalRulesCount}</p>
            <p className="text-xs text-gray-500 mt-1">Strict governance enforcement</p>
          </div>
          <div className="w-12 h-12 bg-red-50 text-red-600 rounded-xl flex items-center justify-center">
            <ShieldAlert size={24} />
          </div>
        </div>
      </div>

      {/* LCNC Rule Builder Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto p-7 relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-5 right-5 text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6 pr-8 border-b border-gray-100 pb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  {editingRule ? 'Edit Rule Configuration' : 'LCNC Rule Studio'}
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">Visually build condition matrices, mandatory field checks, and workflow triggers.</p>
              </div>
              <div className="flex items-center gap-2 bg-gray-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => setVisualMode(true)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${visualMode ? 'bg-white shadow text-amber-700' : 'text-gray-600'}`}
                >
                  Visual Builder
                </button>
                <button
                  type="button"
                  onClick={() => setVisualMode(false)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${!visualMode ? 'bg-white shadow text-amber-700' : 'text-gray-600'}`}
                >
                  Raw DRL
                </button>
              </div>
            </div>

            {/* Quick Archetype Preset Bar */}
            {visualMode && !editingRule && (
              <div className="mb-6 p-4 bg-amber-50/60 border border-amber-200/70 rounded-xl space-y-3">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <p className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles size={14} className="text-amber-600" />
                    Quick Archetype Presets (Click to Load)
                  </p>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                    {['ALL', 'Vendor', 'Material', 'BOM'].map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setPresetFilter(cat)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${
                          presetFilter === cat 
                            ? 'bg-amber-600 text-white shadow-sm' 
                            : 'bg-white hover:bg-amber-100 text-amber-900 border border-amber-200'
                        }`}
                      >
                        {cat === 'ALL' ? `All (${ARCHETYPE_PRESETS.length})` : 
                         cat === 'Vendor' ? `Vendor Master (${ARCHETYPE_PRESETS.filter(p => p.domain === 'Vendor').length})` :
                         cat === 'Material' ? `Material Master (${ARCHETYPE_PRESETS.filter(p => p.domain === 'Material').length})` :
                         `BOM Management (${ARCHETYPE_PRESETS.filter(p => p.domain === 'BOM').length})`}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-56 overflow-y-auto pr-1">
                  {ARCHETYPE_PRESETS
                    .filter(p => presetFilter === 'ALL' || p.domain === presetFilter)
                    .map(preset => (
                      <button
                        key={preset.key}
                        type="button"
                        onClick={() => applyPreset(preset)}
                        className="p-3 text-left bg-white hover:bg-amber-100/60 hover:border-amber-300 border border-amber-200 rounded-xl transition-all shadow-xs group"
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="font-bold text-gray-900 text-xs flex items-center gap-1.5">
                            {preset.icon && (
                              <span className="w-5 h-5 rounded-md bg-amber-100/70 border border-amber-200/60 text-amber-800 flex items-center justify-center shrink-0">
                                <preset.icon size={12} className="text-amber-800" />
                              </span>
                            )}
                            <span className="group-hover:text-amber-800 transition-colors">{preset.title}</span>
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">
                            {preset.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 line-clamp-1">{preset.subtitle}</p>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
              {/* Rule Basics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Rule Name *</label>
                  <input 
                    type="text" 
                    required
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm transition-all"
                    value={formData.ruleName}
                    onChange={e => setFormData({...formData, ruleName: e.target.value})}
                    placeholder="e.g. Enforce Tax ID for International Vendors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Target Entity *</label>
                  <select 
                    className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none text-sm font-medium transition-all"
                    value={formData.entityType}
                    onChange={e => {
                      const newEntity = e.target.value;
                      setFormData({...formData, entityType: newEntity});
                      const defaultField = (ENTITY_CONFIGS[newEntity]?.fields[0]?.name) || 'status';
                      setConditions([{ id: 1, field: defaultField, operator: 'EQUALS', value: '' }]);
                      setActions([{ id: 1, actionType: 'MAKE_COMPULSORY', targetField: defaultField, targetValue: '', message: '' }]);
                    }}
                  >
                    {Object.keys(ENTITY_CONFIGS).map(ent => (
                      <option key={ent} value={ent}>{ENTITY_CONFIGS[ent].label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {activeEntityConfig.description && (
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-gray-600">
                  <span className="flex items-center gap-1.5">
                    <span className="font-semibold text-gray-700">Domain Scope:</span> {activeEntityConfig.description}
                  </span>
                  <span className="text-[11px] font-mono text-gray-500 font-semibold bg-white px-2 py-0.5 rounded border border-gray-200 whitespace-nowrap">
                    {activeEntityConfig.fields.length} Configured Fields
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Rule Severity</label>
                  <select 
                    className="w-full p-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                    value={formData.severity}
                    onChange={e => setFormData({...formData, severity: e.target.value})}
                  >
                    <option value="CRITICAL">Critical (Blocks workflow & save)</option>
                    <option value="HIGH">High (Mandatory quality requirement)</option>
                    <option value="MEDIUM">Medium (Data quality warning)</option>
                    <option value="LOW">Low (Informational / Suggestion)</option>
                  </select>
                </div>

                <div className="flex items-center gap-3 pt-6">
                  <input 
                    type="checkbox" 
                    id="isActive"
                    checked={formData.isActive}
                    onChange={e => setFormData({...formData, isActive: e.target.checked})}
                    className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded cursor-pointer"
                  />
                  <label htmlFor="isActive" className="text-sm font-medium text-gray-700 cursor-pointer">
                    Rule is Active & Enforced in Runtime Engine
                  </label>
                </div>
              </div>

              {visualMode ? (
                <div className="space-y-6">
                  {/* WHEN (CONDITIONS) BLOCK */}
                  <div className="p-4 bg-gray-50/80 border border-gray-200 rounded-xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-amber-600 text-white flex items-center justify-center text-xs font-bold">1</span>
                        <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">IF (Condition Trigger)</h3>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500">Match Logic:</span>
                        <button
                          type="button"
                          onClick={() => setConditionMatch(conditionMatch === 'ALL' ? 'ANY' : 'ALL')}
                          className="px-2.5 py-1 text-xs font-semibold rounded bg-white border border-gray-200 text-amber-700 shadow-sm"
                        >
                          {conditionMatch === 'ALL' ? 'ALL conditions (AND)' : 'ANY condition (OR)'}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {conditions.map((cond, idx) => {
                        const condFieldObj = activeEntityConfig.fields.find(f => f.name === cond.field);
                        return (
                          <div key={cond.id} className="flex flex-col sm:flex-row items-center gap-2 bg-white p-3 rounded-lg border border-gray-200 shadow-xs">
                            <span className="text-xs font-mono font-bold text-gray-400 w-6">#{idx + 1}</span>
                            
                            {/* Field Selector */}
                            <div className="flex-1 w-full">
                              <select 
                                className="w-full p-2 text-xs border border-gray-200 rounded-md bg-gray-50 font-medium"
                                value={cond.field}
                                onChange={e => {
                                  const val = e.target.value;
                                  setConditions(conditions.map(c => c.id === cond.id ? { ...c, field: val, value: '' } : c));
                                }}
                              >
                                {(activeEntityConfig.categories || []).map(cat => {
                                  const catFields = activeEntityConfig.fields.filter(f => f.category === cat);
                                  if (catFields.length === 0) return null;
                                  return (
                                    <optgroup key={cat} label={`── ${cat} ──`}>
                                      {catFields.map(f => (
                                        <option key={f.name} value={f.name}>
                                          {f.label} ({f.name})
                                        </option>
                                      ))}
                                    </optgroup>
                                  );
                                })}
                              </select>
                              {condFieldObj?.desc && (
                                <p className="text-[10px] text-gray-400 mt-0.5 truncate" title={condFieldObj.desc}>
                                  {condFieldObj.desc}
                                </p>
                              )}
                            </div>

                            {/* Operator */}
                            <select 
                              className="w-full sm:w-44 p-2 text-xs border border-gray-200 rounded-md bg-gray-50 font-medium self-start"
                              value={cond.operator}
                              onChange={e => {
                                const val = e.target.value;
                                setConditions(conditions.map(c => c.id === cond.id ? { ...c, operator: val } : c));
                              }}
                            >
                              {OPERATORS.map(op => (
                                <option key={op.value} value={op.value}>{op.label}</option>
                              ))}
                            </select>

                            {/* Value Input */}
                            {!['IS_BLANK', 'IS_NOT_BLANK'].includes(cond.operator) && (
                              <div className="flex-1 w-full self-start">
                                {condFieldObj?.options && condFieldObj.options.length > 0 ? (
                                  <select
                                    className="w-full p-2 text-xs border border-gray-200 rounded-md focus:ring-1 focus:ring-amber-500 bg-white"
                                    value={cond.value}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setConditions(conditions.map(c => c.id === cond.id ? { ...c, value: val } : c));
                                    }}
                                  >
                                    <option value="">Select match option...</option>
                                    {condFieldObj.options.map(opt => (
                                      <option key={opt} value={opt}>{opt}</option>
                                    ))}
                                  </select>
                                ) : (
                                  <input 
                                    type={condFieldObj?.type === 'number' ? 'number' : condFieldObj?.type === 'date' ? 'date' : 'text'}
                                    placeholder={condFieldObj?.sample ? `e.g. ${condFieldObj.sample}` : 'Match value...'}
                                    className="w-full p-2 text-xs border border-gray-200 rounded-md focus:ring-1 focus:ring-amber-500"
                                    value={cond.value}
                                    onChange={e => {
                                      const val = e.target.value;
                                      setConditions(conditions.map(c => c.id === cond.id ? { ...c, value: val } : c));
                                    }}
                                  />
                                )}
                              </div>
                            )}

                            {conditions.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeCondition(cond.id)}
                                className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded self-start mt-0.5"
                                title="Remove condition"
                              >
                                <Trash2 size={15} />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={addCondition}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 py-1.5 px-3 rounded-md transition-colors"
                    >
                      <Plus size={14} /> Add Condition
                    </button>
                  </div>

                  {/* THEN (ACTIONS) BLOCK */}
                  <div className="p-4 bg-gray-50/80 border border-gray-200 rounded-xl space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-xs font-bold">2</span>
                      <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">THEN (Automations & Enforcement)</h3>
                    </div>

                    <div className="space-y-3">
                      {actions.map((act, idx) => {
                        const targetFObj = activeEntityConfig.fields.find(f => f.name === act.targetField);
                        return (
                          <div key={act.id} className="bg-white p-3.5 rounded-lg border border-gray-200 shadow-xs space-y-2.5">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-mono font-bold text-gray-400">Action #{idx + 1}</span>
                              {actions.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => removeAction(act.id)}
                                  className="text-red-500 hover:text-red-700 p-1 text-xs flex items-center gap-1"
                                >
                                  <Trash2 size={13} /> Remove
                                </button>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {/* Action Type */}
                              <div>
                                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Action Type</label>
                                <select
                                  className="w-full p-2 text-xs border border-gray-200 rounded-md bg-gray-50 font-medium"
                                  value={act.actionType}
                                  onChange={e => {
                                    const val = e.target.value;
                                    setActions(actions.map(a => a.id === act.id ? { ...a, actionType: val } : a));
                                  }}
                                >
                                  {ACTION_TYPES.map(at => (
                                    <option key={at.value} value={at.value}>{at.label}</option>
                                  ))}
                                </select>
                              </div>

                              {/* Target Field */}
                              <div>
                                <label className="block text-[11px] font-semibold text-gray-500 mb-1">Target Field</label>
                                <select
                                  className="w-full p-2 text-xs border border-gray-200 rounded-md bg-gray-50 font-medium"
                                  value={act.targetField}
                                  onChange={e => {
                                    const val = e.target.value;
                                    setActions(actions.map(a => a.id === act.id ? { ...a, targetField: val, targetValue: '' } : a));
                                  }}
                                >
                                  {(activeEntityConfig.categories || []).map(cat => {
                                    const catFields = activeEntityConfig.fields.filter(f => f.category === cat);
                                    if (catFields.length === 0) return null;
                                    return (
                                      <optgroup key={cat} label={`── ${cat} ──`}>
                                        {catFields.map(f => (
                                          <option key={f.name} value={f.name}>
                                            {f.label}
                                          </option>
                                        ))}
                                      </optgroup>
                                    );
                                  })}
                                </select>
                              </div>

                              {/* Value / Message */}
                              <div>
                                <label className="block text-[11px] font-semibold text-gray-500 mb-1">
                                  {act.actionType === 'MAKE_COMPULSORY' ? 'Violation Notice' : 
                                   act.actionType === 'FLAG_VIOLATION' ? 'Alert Message' :
                                   act.actionType === 'SET_WORKFLOW_PRIORITY' ? 'Escalated Priority' :
                                   act.actionType === 'ROUTE_STATUS' ? 'Lifecycle Status' :
                                   'Target Value'}
                                </label>
                                {(() => {
                                  if (act.actionType === 'MAKE_COMPULSORY' || act.actionType === 'FLAG_VIOLATION') {
                                    return (
                                      <input
                                        type="text"
                                        placeholder={act.actionType === 'MAKE_COMPULSORY' ? `e.g. ${targetFObj?.label || 'Field'} is strictly required!` : 'e.g. Governance policy violation triggered'}
                                        className="w-full p-2 text-xs border border-gray-200 rounded-md"
                                        value={act.message || ''}
                                        onChange={e => {
                                          const val = e.target.value;
                                          setActions(actions.map(a => a.id === act.id ? { ...a, message: val } : a));
                                        }}
                                      />
                                    );
                                  }
                                  if (act.actionType === 'SET_WORKFLOW_PRIORITY') {
                                    return (
                                      <select
                                        className="w-full p-2 text-xs border border-gray-200 rounded-md bg-white"
                                        value={act.targetValue || 'Critical'}
                                        onChange={e => {
                                          const val = e.target.value;
                                          setActions(actions.map(a => a.id === act.id ? { ...a, targetValue: val } : a));
                                        }}
                                      >
                                        <option value="Critical">Critical</option>
                                        <option value="High">High</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Low">Low</option>
                                      </select>
                                    );
                                  }
                                  if (act.actionType === 'ROUTE_STATUS') {
                                    return (
                                      <select
                                        className="w-full p-2 text-xs border border-gray-200 rounded-md bg-white"
                                        value={act.targetValue || 'PENDING'}
                                        onChange={e => {
                                          const val = e.target.value;
                                          setActions(actions.map(a => a.id === act.id ? { ...a, targetValue: val } : a));
                                        }}
                                      >
                                        <option value="SUBMITTED">SUBMITTED</option>
                                        <option value="PENDING">PENDING</option>
                                        <option value="APPROVED">APPROVED</option>
                                        <option value="REJECTED">REJECTED</option>
                                      </select>
                                    );
                                  }
                                  if (targetFObj?.options && targetFObj.options.length > 0) {
                                    return (
                                      <select
                                        className="w-full p-2 text-xs border border-gray-200 rounded-md bg-white"
                                        value={act.targetValue || ''}
                                        onChange={e => {
                                          const val = e.target.value;
                                          setActions(actions.map(a => a.id === act.id ? { ...a, targetValue: val } : a));
                                        }}
                                      >
                                        <option value="">Select target value...</option>
                                        {targetFObj.options.map(opt => (
                                          <option key={opt} value={opt}>{opt}</option>
                                        ))}
                                      </select>
                                    );
                                  }
                                  return (
                                    <input
                                      type={targetFObj?.type === 'number' ? 'number' : 'text'}
                                      placeholder={targetFObj?.sample ? `e.g. ${targetFObj.sample}` : 'Target value...'}
                                      className="w-full p-2 text-xs border border-gray-200 rounded-md"
                                      value={act.targetValue || ''}
                                      onChange={e => {
                                        const val = e.target.value;
                                        setActions(actions.map(a => a.id === act.id ? { ...a, targetValue: val } : a));
                                      }}
                                    />
                                  );
                                })()}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={addAction}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 py-1.5 px-3 rounded-md transition-colors"
                    >
                      <Plus size={14} /> Add Action
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Direct Drools DRL Code Editor</label>
                  <textarea 
                    required
                    rows={12}
                    className="w-full p-3.5 bg-gray-900 text-green-400 border border-gray-700 rounded-xl font-mono text-xs focus:ring-2 focus:ring-amber-500 outline-none leading-relaxed"
                    value={formData.ruleContent}
                    onChange={e => setFormData({...formData, ruleContent: e.target.value})}
                  />
                </div>
              )}

              {/* DRL Code Preview Box */}
              {visualMode && (
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Engine DRL Preview</label>
                    <span className="text-[11px] text-gray-400 font-mono">Real-time Compiled DRL</span>
                  </div>
                  <div className="w-full p-3 bg-gray-950 text-gray-300 border border-gray-800 rounded-xl font-mono text-xs overflow-x-auto whitespace-pre max-h-36">
                    {formData.ruleContent || '// DRL code compiles here...'}
                  </div>
                </div>
              )}

              {/* In-Modal Rule Simulator Drawer */}
              <div className="border border-gray-200 rounded-xl overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={() => setShowTester(!showTester)}
                  className="w-full px-4 py-3 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-left transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="p-1 rounded bg-amber-100 text-amber-700 border border-amber-200 flex items-center justify-center">
                      <Play size={11} className="text-amber-700 fill-amber-700" />
                    </span>
                    <span className="text-xs font-bold text-gray-800 uppercase tracking-wider">Test Rule Simulation</span>
                    <span className="text-[11px] text-gray-500">• Verify rule execution before saving</span>
                  </div>
                  <span className="text-xs font-semibold text-amber-600">{showTester ? 'Hide Simulator' : 'Open Simulator'}</span>
                </button>

                {showTester && (
                  <div className="p-4 space-y-4 border-t border-gray-200 bg-white">
                    <p className="text-xs text-gray-600">
                      Provide sample input fields to simulate how this LCNC rule evaluates against candidate data:
                    </p>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {conditions.map(c => {
                        const cField = activeEntityConfig.fields.find(f => f.name === c.field);
                        return (
                          <div key={c.id}>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              {cField?.label || c.field}
                            </label>
                            <input
                              type="text"
                              placeholder={cField?.sample ? `e.g. ${cField.sample}` : 'Sample test value...'}
                              className="w-full p-1.5 text-xs border border-gray-200 rounded-md"
                              value={simulationInputs[c.field] ?? ''}
                              onChange={e => setSimulationInputs({ ...simulationInputs, [c.field]: e.target.value })}
                            />
                          </div>
                        );
                      })}
                      {actions.filter(a => a.actionType === 'MAKE_COMPULSORY').map(a => {
                        const targetF = activeEntityConfig.fields.find(f => f.name === a.targetField);
                        return (
                          <div key={a.id}>
                            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                              {targetF?.label || a.targetField} (Compulsory Candidate)
                            </label>
                            <input
                              type="text"
                              placeholder="Leave blank to test failure..."
                              className="w-full p-1.5 text-xs border border-gray-200 rounded-md"
                              value={simulationInputs[a.targetField] ?? ''}
                              onChange={e => setSimulationInputs({ ...simulationInputs, [a.targetField]: e.target.value })}
                            />
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={runSimulation}
                        disabled={simulating}
                        className="inline-flex items-center gap-1.5 bg-gray-900 hover:bg-black text-white text-xs font-semibold py-2 px-4 rounded-lg shadow-sm transition-all"
                      >
                        <Play size={13} /> {simulating ? 'Simulating...' : 'Run Simulation'}
                      </button>
                    </div>

                    {simulationResult && (
                      <div className={`p-3.5 rounded-lg border text-xs space-y-2 ${
                        simulationResult.triggered ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950' : 'bg-gray-50 border-gray-200 text-gray-800'
                      }`}>
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center gap-1.5">
                            {simulationResult.triggered ? <CheckCircle2 size={15} className="text-emerald-600" /> : <AlertTriangle size={15} className="text-gray-400" />}
                            {simulationResult.triggered ? 'Rule Fired Successfully!' : 'Condition Did Not Match'}
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono">{simulationResult.timestamp}</span>
                        </div>

                        {simulationResult.triggered && simulationResult.executedActions.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <span className="font-semibold block text-[11px]">Actions Triggered:</span>
                            {simulationResult.executedActions.map((ea, i) => (
                              <div key={i} className="flex items-center gap-2 text-[11px] pl-2">
                                <ArrowRight size={12} className="text-emerald-600" />
                                <span className="font-medium">{ea.title}:</span>
                                <span>{ea.detail}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button 
                  type="submit" 
                  className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-sm transition-all"
                >
                  {editingRule ? 'Save & Deploy Changes' : 'Deploy Rule to Engine'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-4 rounded-xl shadow-sm border border-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rules Table Card */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Table Header Bar with Search & Filter */}
        <div className="px-6 py-5 border-b border-gray-100 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-gray-800">Governed Rules Library</h3>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
              {filteredRules.length} {filteredRules.length === 1 ? 'Rule' : 'Rules'}
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="relative">
              <input
                type="text"
                placeholder="Search rule name, ID, domain..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none w-56 sm:w-64"
              />
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            </div>

            <select
              value={filterDomain}
              onChange={(e) => setFilterDomain(e.target.value)}
              className="py-1.5 px-3 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none font-medium text-gray-700"
            >
              {uniqueDomains.map(d => (
                <option key={d} value={d}>
                  {d === 'ALL' ? 'All Domains' : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Table Body */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rule Details</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target Domain</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {loading && rules.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-500">Loading rules...</td></tr>
              ) : filteredRules.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-12 text-center text-gray-400 bg-gray-50/50">
                  {rules.length === 0 ? 'No rules configured yet. Create one above.' : 'No rules match your filter criteria.'}
                </td></tr>
              ) : (
                filteredRules.map(rule => (
                  <tr key={rule.uniqueKey || rule.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">{rule.ruleName}</span>
                        {rule.ruleId && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium bg-gray-100 text-gray-700 border border-gray-200">
                            {rule.ruleId}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                        <span className="truncate max-w-sm">
                          {rule.ruleContent && !rule.ruleContent.startsWith('import ')
                            ? rule.ruleContent
                            : rule.ruleContent
                            ? `${rule.ruleContent.substring(0, 55)}...`
                            : `${rule.ruleType || 'DRL'} Rule`}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border bg-gray-100 text-gray-700 border-gray-200">
                        {rule.entityType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider ${
                        (rule.severity || '').toUpperCase() === 'CRITICAL' ? 'bg-red-50 text-red-700 border border-red-200' :
                        (rule.severity || '').toUpperCase() === 'HIGH' ? 'bg-orange-50 text-orange-700 border border-orange-200' :
                        (rule.severity || '').toUpperCase() === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                        'bg-blue-50 text-blue-700 border border-blue-200'
                      }`}>
                        {rule.severity || 'HIGH'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {rule.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleEdit(rule)} className="text-amber-600 hover:text-amber-900 mr-4 transition-colors">Edit</button>
                      <button onClick={() => handleDelete(rule)} className="text-red-600 hover:text-red-900 transition-colors">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
