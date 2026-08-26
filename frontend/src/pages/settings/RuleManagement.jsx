import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function RuleManagement() {
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [visualMode, setVisualMode] = useState(true);
  const [showModal, setShowModal] = useState(false);
  
  const [formData, setFormData] = useState({
    ruleName: '',
    entityType: 'Vendor',
    ruleContent: '',
    isActive: true
  });

  const [builderData, setBuilderData] = useState({
    conditionField: 'vendorType',
    operator: 'EQUALS',
    conditionValue: '',
    actionField: 'currency',
    actionValue: ''
  });

  // Entity field mappings for the visual builder
  const entityFields = {
    Vendor: ['vendorType', 'country', 'currency', 'status'],
    Material: ['materialName', 'materialType', 'materialGroup', 'status'],
    Part: ['category', 'status'],
    BOMChangeRequest: ['status']
  };

  const fetchRules = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/rules');
      setRules(res.data);
    } catch (error) {
      console.error('Error fetching rules:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRules();
  }, []);

  // Auto-generate DRL when visual builder data changes
  useEffect(() => {
    if (!visualMode) return;
    
    if (builderData.conditionField && builderData.actionField) {
      const isRel = (f) => ['vendorType', 'country', 'currency', 'materialType', 'materialGroup'].includes(f);

      let condition = '';
      if (isRel(builderData.conditionField)) {
        const checkMethod = `check${builderData.conditionField.charAt(0).toUpperCase()}${builderData.conditionField.slice(1)}`;
        condition = `eval(com.alphaxine.util.RuleHelper.${checkMethod}($entity, "${builderData.conditionValue}"))`;
      } else {
        if (builderData.operator === 'EQUALS') {
          condition = `${builderData.conditionField} != null && ${builderData.conditionField}.equalsIgnoreCase("${builderData.conditionValue}")`;
        } else if (builderData.operator === 'CONTAINS') {
          condition = `${builderData.conditionField} != null && ${builderData.conditionField}.toLowerCase().contains("${builderData.conditionValue.toLowerCase()}")`;
        }
      }

      let action = '';
      if (isRel(builderData.actionField)) {
        const setMethod = `set${builderData.actionField.charAt(0).toUpperCase()}${builderData.actionField.slice(1)}`;
        action = `com.alphaxine.util.RuleHelper.${setMethod}($entity, "${builderData.actionValue}");`;
      } else {
        const setterMethod = `set${builderData.actionField.charAt(0).toUpperCase()}${builderData.actionField.slice(1)}`;
        action = `$entity.${setterMethod}("${builderData.actionValue}");`;
      }

      let generatedDrl = `import com.alphaxine.model.${formData.entityType};\n`;
      
      if (formData.entityType === 'Material') {
        generatedDrl += `import com.alphaxine.model.MaterialChangeRequest;\n`;
      }

      generatedDrl += `\nrule "${formData.ruleName || 'Auto Generated Rule'}"\nwhen\n    $entity : ${formData.entityType}( ${condition} )\nthen\n    ${action}\n    System.out.println("Rule triggered: ${formData.ruleName}");\nend`;

      // If entity is Material, also generate the rule for MaterialChangeRequest so it fires during the request phase
      if (formData.entityType === 'Material') {
        generatedDrl += `\n\nrule "${formData.ruleName || 'Auto Generated Rule'}_ChangeRequest"\nwhen\n    $entity : MaterialChangeRequest( ${condition} )\nthen\n    ${action}\n    System.out.println("Rule triggered on Change Request: ${formData.ruleName}");\nend`;
      }

      setFormData(prev => ({ ...prev, ruleContent: generatedDrl }));
    }
  }, [builderData, formData.entityType, formData.ruleName, visualMode]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingRule) {
        await axios.put(`/api/rules/${editingRule.id}`, formData);
      } else {
        await axios.post('/api/rules', formData);
      }
      setEditingRule(null);
      setFormData({ ruleName: '', entityType: 'Vendor', ruleContent: '', isActive: true });
      setBuilderData({ conditionField: 'vendorType', operator: 'EQUALS', conditionValue: '', actionField: 'currency', actionValue: '' });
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
      entityType: rule.entityType,
      ruleContent: rule.ruleContent,
      isActive: rule.isActive
    });
    setVisualMode(false); // Switch to code mode when editing an existing rule to prevent overwriting complex logic
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this rule?')) {
      try {
        await axios.delete(`/api/rules/${id}`);
        fetchRules();
      } catch (error) {
        console.error('Error deleting rule:', error);
      }
    }
  };

  const handleReload = async () => {
    try {
      await axios.post('/api/rules/reload');
      alert('Rules reloaded successfully in the engine!');
    } catch (error) {
      alert('Failed to reload rules');
    }
  };

  return (
    <div className="p-8 space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Rule Management</h1>
          <p className="text-gray-500 mt-1">Configure automated business logic dynamically.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              setEditingRule(null);
              setFormData({ ruleName: '', entityType: 'Vendor', ruleContent: '', isActive: true });
              setBuilderData({ conditionField: 'vendorType', operator: 'EQUALS', conditionValue: '', actionField: 'currency', actionValue: '' });
              setVisualMode(true);
              setShowModal(true);
            }} 
            className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition-colors"
          >
            Create New Rule
          </button>
          <button onClick={handleReload} className="bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2 px-6 rounded-lg shadow-sm transition-colors">
            Force Engine Reload
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 relative">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <div className="flex justify-between items-center mb-6 pr-8">
              <h2 className="text-xl font-bold text-gray-800">{editingRule ? 'Edit Rule' : 'Create New Rule'}</h2>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-gray-500 font-medium">Visual Builder</span>
                <button 
                  type="button" 
                  onClick={() => setVisualMode(!visualMode)}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${visualMode ? 'bg-amber-600' : 'bg-gray-300'}`}
                >
                  <span className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${visualMode ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
            
            <form onSubmit={handleSave} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rule Name</label>
                <input 
                  type="text" 
                  required
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                  value={formData.ruleName}
                  onChange={e => setFormData({...formData, ruleName: e.target.value})}
                  placeholder="e.g. Set Domestic Currency"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Entity Type</label>
                <select 
                  className="w-full p-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-all"
                  value={formData.entityType}
                  onChange={e => {
                    setFormData({...formData, entityType: e.target.value});
                    if(entityFields[e.target.value]) {
                      setBuilderData({
                        ...builderData, 
                        conditionField: entityFields[e.target.value][0],
                        actionField: entityFields[e.target.value][1] || entityFields[e.target.value][0]
                      });
                    }
                  }}
                >
                  <option value="Vendor">Vendor</option>
                  <option value="Material">Material</option>
                  <option value="Part">Part</option>
                  <option value="BOMChangeRequest">BOMChangeRequest</option>
                </select>
              </div>

              {visualMode ? (
                <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-xl space-y-4">
                  <h3 className="text-sm font-semibold text-amber-900 uppercase tracking-wider">IF (Condition)</h3>
                  <div className="space-y-3">
                    <select 
                      className="w-full p-2 text-sm border border-amber-200 rounded-md focus:ring-amber-500 focus:border-amber-500"
                      value={builderData.conditionField}
                      onChange={e => setBuilderData({...builderData, conditionField: e.target.value})}
                    >
                      {entityFields[formData.entityType]?.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                    
                    <select 
                      className="w-full p-2 text-sm border border-amber-200 rounded-md focus:ring-amber-500 focus:border-amber-500"
                      value={builderData.operator}
                      onChange={e => setBuilderData({...builderData, operator: e.target.value})}
                    >
                      <option value="EQUALS">Equals</option>
                      <option value="CONTAINS">Contains</option>
                    </select>

                    <input 
                      type="text" 
                      placeholder="Value (e.g. domestic)"
                      className="w-full p-2 text-sm border border-amber-200 rounded-md focus:ring-amber-500 focus:border-amber-500"
                      value={builderData.conditionValue}
                      onChange={e => setBuilderData({...builderData, conditionValue: e.target.value})}
                    />
                  </div>

                  <div className="border-t border-amber-100 pt-4 mt-4"></div>
                  <h3 className="text-sm font-semibold text-amber-900 uppercase tracking-wider">THEN (Action)</h3>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">Set</span>
                      <select 
                        className="flex-1 p-2 text-sm border border-amber-200 rounded-md focus:ring-amber-500 focus:border-amber-500"
                        value={builderData.actionField}
                        onChange={e => setBuilderData({...builderData, actionField: e.target.value})}
                      >
                        {entityFields[formData.entityType]?.map(f => <option key={f} value={f}>{f}</option>)}
                      </select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">To</span>
                      <input 
                        type="text" 
                        placeholder="Value (e.g. INR)"
                        className="flex-1 p-2 text-sm border border-amber-200 rounded-md focus:ring-amber-500 focus:border-amber-500"
                        value={builderData.actionValue}
                        onChange={e => setBuilderData({...builderData, actionValue: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Code Editor (DRL)</label>
                  <textarea 
                    required
                    rows={10}
                    className="w-full p-3 bg-gray-900 text-green-400 border border-gray-700 rounded-lg font-mono text-sm focus:ring-2 focus:ring-amber-500 outline-none"
                    value={formData.ruleContent}
                    onChange={e => setFormData({...formData, ruleContent: e.target.value})}
                  />
                </div>
              )}

              {visualMode && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">Generated Rule Preview</label>
                  <div className="w-full p-3 bg-gray-900 text-gray-300 border border-gray-700 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre">
                    {formData.ruleContent || '// Code will appear here...'}
                  </div>
                </div>
              )}

              <div className="flex items-center">
                <input 
                  type="checkbox" 
                  id="isActive"
                  checked={formData.isActive}
                  onChange={e => setFormData({...formData, isActive: e.target.checked})}
                  className="h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                />
                <label htmlFor="isActive" className="ml-2 block text-sm font-medium text-gray-700">Rule is Active</label>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors">
                  {editingRule ? 'Update Rule' : 'Save Rule'}
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setEditingRule(null);
                    setFormData({ ruleName: '', entityType: 'Vendor', ruleContent: '', isActive: true });
                    setVisualMode(true);
                    setShowModal(false);
                  }}
                  className="flex-1 bg-white hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-4 rounded-lg shadow-sm border border-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* List */}
      <div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-100 bg-white">
            <h3 className="text-lg font-semibold text-gray-800">Active Rules</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rule Details</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Target Entity</th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {loading && rules.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-12 text-center text-gray-500">Loading rules...</td></tr>
                ) : rules.length === 0 ? (
                  <tr><td colSpan="4" className="px-6 py-12 text-center text-gray-400 bg-gray-50/50">No rules configured yet. Create one on the left.</td></tr>
                ) : (
                  rules.map(rule => (
                    <tr key={rule.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{rule.ruleName}</div>
                        <div className="text-xs text-gray-500 mt-1 truncate max-w-xs">{rule.ruleContent.substring(0, 50)}...</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                          {rule.entityType}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${rule.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                          {rule.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleEdit(rule)} className="text-amber-600 hover:text-amber-900 mr-4 transition-colors">Edit</button>
                        <button onClick={() => handleDelete(rule.id)} className="text-red-600 hover:text-red-900 transition-colors">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
