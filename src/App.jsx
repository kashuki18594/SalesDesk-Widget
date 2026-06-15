import React, { useState, useEffect, useRef } from 'react';
import { Trash2, CheckCircle2, AlertCircle, Loader2, ChevronDown, X } from 'lucide-react';

const PRODUCT_TYPES = [
  'Alloy', 'Carpet', 'Furniture', 'Loose Furniture', 'Accessories',
  'Sonidoa', 'Seating', 'Feltch', 'HM PODs', 'Fremary PODs',
  'Neuron Activation', 'Uni Acoustic', 'E3 Acoustic', 'Electrical Accessories'
];

const FORM_FIELDS = [
  { name: 'projectName', label: 'Project Name', type: 'text', placeholder: 'EY NOIDA', required: true },
  { name: 'architect', label: 'Architect', type: 'text', placeholder: 'Praxis', required: false },
  { name: 'contractor', label: 'Contractor', type: 'text', placeholder: 'Aperion', required: false },
  { name: 'pmc', label: 'PMC', type: 'text', placeholder: '—', required: false },
  { name: 'projectSize', label: 'Project Size (Sqft)', type: 'number', placeholder: '0', required: false },
  { name: 'inquiryReceivedDate', label: 'Inquiry Received Date', type: 'date', required: false },
  { name: 'quotedForEnquiry', label: 'Quoted for the Enquiry', type: 'select', options: ['Yes', 'No'], required: false },
  { name: 'quotedDate', label: 'Quoted Date', type: 'date', required: false },
  { name: 'valueWithoutGst', label: 'Value without GST', type: 'number', placeholder: '37,000', required: false },
  { name: 'salesperson', label: 'Salesperson', type: 'text', placeholder: 'Prakash Chand', required: false },
  { name: 'status', label: 'Status', type: 'select', options: ['Won', 'Lost', 'Pending', 'Quotation Sent'], required: false },
  { name: 'remarks', label: 'Remarks', type: 'textarea', placeholder: 'PO received', required: false }
];

// ─── Helper Functions ─────────────────────────────────────────────────────

const createFieldName = (productType, fieldName) => {
  if (!productType) return '';
  const cleaned = productType.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_]/g, '');
  const fieldCleaned = fieldName.replace(/([A-Z])/g, '_$1').toUpperCase();
  return `${cleaned}_${fieldCleaned}`.replace(/^_/, '');
};

const createAPIPayload = (productType, formData, dealId, recordId = null) => {
  const payload = {
    Product_Type: productType,
    Deal: { id: dealId },
  };

  if (recordId) payload.id = recordId;

  Object.entries(formData).forEach(([key, value]) => {
    if (value !== null && value !== '') {
      const apiFieldName = createFieldName(productType, key);
      if (apiFieldName) payload[apiFieldName] = value;
    }
  });

  return payload;
};

const buildProductFormInstance = (productType = '', initialData = null) => {
  const defaultFormData = FORM_FIELDS.reduce((acc, field) => {
    acc[field.name] = initialData ? initialData[field.name] || '' : '';
    return acc;
  }, {});

  return {
    id: initialData?.id || (productType ? `prod_${productType}` : 'default_first_form'),
    productType: productType,
    formData: defaultFormData,
    isExisting: !!initialData?.id
  };
};

const mapCRMDataToForms = (crmRecords) => {
  return crmRecords.map(record => {
    const productType = record.Product_Type;
    const formData = {};

    FORM_FIELDS.forEach(field => {
      const apiFieldName = createFieldName(productType, field.name);
      formData[field.name] = record[apiFieldName] !== undefined ? record[apiFieldName] : '';
    });

    return {
      id: record.id,
      productType: productType,
      formData: formData,
      isExisting: true
    };
  });
};

// ─── Multi-Select Dropdown Component ──────────────────────────────────────
function MultiSelectDropdown({ selected, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleSelect = (type) => {
    if (selected.includes(type)) {
      onChange(selected.filter(t => t !== type));
    } else {
      onChange([...selected, type]);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[38px] w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-white flex flex-wrap gap-1.5 items-center justify-between cursor-pointer focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-400 transition-all"
      >
        <div className="flex flex-wrap gap-1.5 items-center">
          {selected.length === 0 && <span className="text-xs text-slate-400">Select Product Types...</span>}
          {selected.map(type => (
            <span key={type} className="inline-flex items-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-medium px-2 py-0.5 rounded-md">
              {type}
              <X className="w-3 h-3 cursor-pointer hover:text-blue-900" onClick={(e) => { e.stopPropagation(); toggleSelect(type); }} />
            </span>
          ))}
        </div>
        <ChevronDown className="w-4 h-4 text-slate-400" />
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-60 overflow-y-auto p-1.5 space-y-0.5">
          {PRODUCT_TYPES.map(type => {
            const isSelected = selected.includes(type);
            return (
              <div
                key={type}
                onClick={() => toggleSelect(type)}
                className={`px-3 py-2 text-xs font-medium rounded-lg cursor-pointer transition-colors ${isSelected ? 'bg-blue-600 text-white' : 'hover:bg-slate-50 text-slate-700'
                  }`}
              >
                {type}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main Component ─────────────────────────────────────────────────────────

export default function EnhancedSalesDeskForm({ dealId, onSubmitSuccess }) {
  const [productForms, setProductForms] = useState([buildProductFormInstance()]);
  const [selectedProductTypes, setSelectedProductTypes] = useState([]);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState({ type: '', message: '' });

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification({ type: '', message: '' }), 7000);
  };

  // ─── Fetch Existing Data From CRM ─────────────────────────────────────────
  useEffect(() => {
    const fetchExistingCRMData = async () => {
      if (!dealId || !window.ZOHO?.CRM?.API?.searchRecord) return;

      setIsLoadingData(true);
      showNotification('info', 'Syncing with Zoho CRM...');

      try {
        const response = await window.ZOHO.CRM.API.searchRecord({
          Entity: 'Sales_Desk_Information',
          Type: 'criteria',
          Query: `(Deal:equals:${dealId})`
        });

        if (response?.data && response.data.length > 0) {
          const mappedForms = mapCRMDataToForms(response.data);
          setProductForms(mappedForms);

          const existingTypes = response.data.map(r => r.Product_Type).filter(Boolean);
          setSelectedProductTypes(existingTypes);

          showNotification('success', `Fetched ${response.data.length} records successfully.`);
        } else {
          showNotification('info', 'No old data found. Ready for a clean entry.');
        }
      } catch (err) {
        console.error('❌ CRM Load Error:', err);
        showNotification('error', 'Failed to fetch data from CRM.');
      } finally {
        setIsLoadingData(false);
      }
    };

    fetchExistingCRMData();
  }, [dealId]);

  // ─── First Form's Multiselect Changes Handler ─────────────────────────────
  const handleMultiSelectChange = (newSelectedTypes) => {
    setSelectedProductTypes(newSelectedTypes);

    setProductForms(currentForms => {
      // Save current form inputs mapped by their product type
      // Filter out empty string types so we don't accidentally map the default empty state
      const existingFormsMap = new Map(
        currentForms
          .filter(f => f.productType)
          .map(f => [f.productType, f])
      );

      // Build the new forms list based exactly on selection
      const updatedForms = newSelectedTypes.map(type => {
        return existingFormsMap.get(type) || buildProductFormInstance(type);
      });

      // If everything is deselected, fallback to a clean default form instance
      if (updatedForms.length === 0) {
        return [buildProductFormInstance()];
      }

      return updatedForms;
    });
  };

  const handleFieldChange = (formId, fieldName, value) => {
    setProductForms(prev => prev.map(form => {
      if (form.id === formId) {
        return {
          ...form,
          formData: { ...form.formData, [fieldName]: value }
        };
      }
      return form;
    }));
  };

  const removeProductForm = (formId, productType) => {
    if (productForms.length === 1) {
      setProductForms([buildProductFormInstance()]);
      setSelectedProductTypes([]);
      return;
    }
    setProductForms(prev => prev.filter(f => f.id !== formId));
    if (productType) {
      setSelectedProductTypes(prev => prev.filter(t => t !== productType));
    }
  };

  // ─── Form Submit ──────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();

    const errors = [];
    productForms.forEach((form, index) => {
      if (!form.productType) errors.push(`Form #{index + 1}: Please select at least one Product Type.`);
      if (!form.formData.projectName?.trim()) errors.push(`Form #{index + 1}: Project Name is required.`);
    });

    if (errors.length > 0) {
      showNotification('error', errors.join(' | '));
      return;
    }

    setIsSubmitting(true);
    showNotification('info', 'Saving records to CRM...');

    console.log("Submitting Forms:", productForms);
    return;

    try {
      for (const form of productForms) {
        const payload = createAPIPayload(form.productType, form.formData, dealId, form.isExisting ? form.id : null);

        if (window.ZOHO?.CRM?.API) {
          if (form.isExisting) {
            await window.ZOHO.CRM.API.updateRecord({ Entity: 'Sales_Desk_Information', APIData: payload, Trigger: ['workflow'] });
          } else {
            await window.ZOHO.CRM.API.insertRecord({ Entity: 'Sales_Desk_Information', APIData: payload, Trigger: ['workflow'] });
          }
        } else {
          console.log("Mock Payload:", payload);
        }
      }
      showNotification('success', 'All forms synced successfully!');
      if (onSubmitSuccess) onSubmitSuccess();
    } catch (err) {
      console.error(err);
      showNotification('error', 'Submission Failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderFormField = (form, field) => {
    const value = form.formData[field.name] || '';
    const fieldId = `${form.id}_${field.name}`;
    const classes = "w-full px-3 py-2 text-xs border border-slate-200 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all";

    if (field.type === 'select') {
      return (
        <select key={fieldId} value={value} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={classes}>
          <option value="">Select {field.label}</option>
          {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    }
    if (field.type === 'textarea') {
      return <textarea key={fieldId} value={value} placeholder={field.placeholder} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={`${classes} resize-none`} rows={2} />;
    }
    return <input key={fieldId} type={field.type} value={value} placeholder={field.placeholder} onChange={(e) => handleFieldChange(form.id, field.name, e.target.value)} className={classes} />;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 sm:p-6 font-sans">
      <div className="max-w-6xl mx-auto space-y-5">

        {/* Sync Loader */}
        {isLoadingData && (
          <div className="flex items-center justify-center p-4 bg-blue-50 text-blue-700 text-xs font-semibold rounded-xl border border-blue-200 animate-pulse">
            <Loader2 className="w-4 h-4 animate-spin mr-2" /> Loading records from Zoho CRM...
          </div>
        )}

        {/* Notifications */}
        {notification.message && !isLoadingData && (
          <div className={`flex items-center gap-3 border rounded-xl p-4 text-sm font-medium ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}>
            {notification.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
            {notification.message}
          </div>
        )}

        {/* ─── GLOBAL CONTROL: Moved Outside the Forms Loop ─── */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-400 mb-1.5">
            Select Product Types to Generate Forms
          </label>
          <MultiSelectDropdown selected={selectedProductTypes} onChange={handleMultiSelectChange} />
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {productForms.map((form, index) => (
            <div key={form.id} className="relative border-2 border-slate-200 bg-white rounded-2xl p-6 shadow-sm hover:border-blue-300 transition-all">

              {/* Card Label */}
              <div className="absolute -top-3 left-4 px-2.5 py-0.5 bg-slate-800 text-white text-[10px] font-bold rounded-md">
                {form.productType ? `Form: ${form.productType}` : "Initial Draft Form"} {form.isExisting && "• [CRM Saved]"}
              </div>

              {/* Product Type Metadata Row */}
              {form.productType && (
                <div className="mb-6 pt-2 flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-lg">
                    Product: {form.productType}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-mono font-semibold bg-emerald-50 px-2 py-1 border border-emerald-100 rounded">
                    CRM API Field Prefix: {createFieldName(form.productType, '')}
                  </span>
                </div>
              )}

              {/* Fields Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                {FORM_FIELDS.map(field => (
                  <div key={field.name} className="flex flex-col">
                    <label className="text-xs font-semibold text-slate-600 mb-1.5 flex items-center justify-between">
                      <span>{field.label} {field.required && <span className="text-rose-500">*</span>}</span>
                      {form.productType && (
                        <span className="text-[9px] text-slate-400 font-mono">{createFieldName(form.productType, field.name)}</span>
                      )}
                    </label>
                    {renderFormField(form, field)}
                  </div>
                ))}
              </div>

              {/* Remove button (Visible if a product type is actively assigned) */}
              {form.productType && (
                <button
                  type="button"
                  onClick={() => removeProductForm(form.id, form.productType)}
                  className="absolute top-4 right-4 p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}

          {/* Submit Button */}
          <div className="flex justify-end p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <button
              type="submit"
              disabled={isSubmitting || productForms.some(f => !f.productType || !f.formData.projectName)}
              className={`px-6 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wide transition-all ${isSubmitting || productForms.some(f => !f.productType || !f.formData.projectName)
                  ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-md active:scale-95'
                }`}
            >
              {isSubmitting ? "Syncing Batch to CRM..." : "Save & Update Zoho CRM"}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}