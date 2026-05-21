import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Edit, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { QueryState } from "~/components/query-state";
import { StatusBadge } from "~/components/status-badge";
import {
  type AdminVenueRule,
  createVenueRule,
  deleteVenueRule,
  getAdminVenueAmenities,
  getAdminVenueRules,
  getAdminVenues,
  setAdminVenueAmenities,
  updateVenueRule,
} from "~/features/admin/admin-api";

type RuleForm = {
  description: string;
  iconName: string;
  isActive: boolean;
  sortOrder: number;
  title: string;
};

const emptyRuleForm: RuleForm = {
  description: "",
  iconName: "",
  isActive: true,
  sortOrder: 0,
  title: "",
};

export default function AdminVenueContent() {
  const queryClient = useQueryClient();
  const [selectedVenueId, setSelectedVenueId] = useState("");
  const [selectedAmenityIds, setSelectedAmenityIds] = useState<string[]>([]);
  const [editingRule, setEditingRule] = useState<AdminVenueRule | null>(null);
  const [ruleForm, setRuleForm] = useState<RuleForm>(emptyRuleForm);

  const {
    data: venues = [],
    error: venuesError,
    isLoading: isVenuesLoading,
  } = useQuery({
    queryFn: getAdminVenues,
    queryKey: ["admin", "venues"],
  });

  useEffect(() => {
    if (!selectedVenueId && venues.length > 0) {
      setSelectedVenueId(venues[0].venue_id);
    }
  }, [venues, selectedVenueId]);

  const {
    data: amenities = [],
    error: amenitiesError,
    isLoading: isAmenitiesLoading,
  } = useQuery({
    enabled: Boolean(selectedVenueId),
    queryFn: () => getAdminVenueAmenities(selectedVenueId),
    queryKey: ["admin", "venue-amenities", selectedVenueId],
  });

  const {
    data: rules = [],
    error: rulesError,
    isLoading: isRulesLoading,
  } = useQuery({
    enabled: Boolean(selectedVenueId),
    queryFn: () => getAdminVenueRules(selectedVenueId),
    queryKey: ["admin", "venue-rules", selectedVenueId],
  });

  useEffect(() => {
    setSelectedAmenityIds(
      amenities.filter((amenity) => amenity.is_assigned).map((amenity) => amenity.amenity_id)
    );
  }, [amenities]);

  useEffect(() => {
    if (editingRule) {
      setRuleForm({
        description: editingRule.description,
        iconName: editingRule.icon_name ?? "",
        isActive: editingRule.is_active,
        sortOrder: editingRule.sort_order,
        title: editingRule.title,
      });
    }
  }, [editingRule]);

  const selectedVenue = useMemo(
    () => venues.find((venue) => venue.venue_id === selectedVenueId),
    [venues, selectedVenueId]
  );

  const saveAmenitiesMutation = useMutation({
    mutationFn: () => setAdminVenueAmenities(selectedVenueId, selectedAmenityIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin", "venue-amenities", selectedVenueId],
      });
    },
  });

  const saveRuleMutation = useMutation({
    mutationFn: () => {
      const input = {
        description: ruleForm.description,
        iconName: ruleForm.iconName.trim() || null,
        isActive: ruleForm.isActive,
        sortOrder: ruleForm.sortOrder,
        title: ruleForm.title,
      };

      return editingRule
        ? updateVenueRule(editingRule.rule_id, input)
        : createVenueRule({ ...input, venueId: selectedVenueId });
    },
    onSuccess: async () => {
      setEditingRule(null);
      setRuleForm(emptyRuleForm);
      await queryClient.invalidateQueries({ queryKey: ["admin", "venue-rules", selectedVenueId] });
    },
  });

  const deleteRuleMutation = useMutation({
    mutationFn: deleteVenueRule,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin", "venue-rules", selectedVenueId] });
    },
  });

  if (isVenuesLoading || venuesError) {
    return <QueryState error={venuesError} isLoading={isVenuesLoading} />;
  }

  function toggleAmenity(amenityId: string) {
    setSelectedAmenityIds((current) =>
      current.includes(amenityId)
        ? current.filter((id) => id !== amenityId)
        : [...current, amenityId]
    );
  }

  function resetRuleForm() {
    setEditingRule(null);
    setRuleForm(emptyRuleForm);
    saveRuleMutation.reset();
  }

  const canSaveRule = Boolean(selectedVenueId && ruleForm.title.trim() && ruleForm.description);

  return (
    <section className="space-y-5">
      <div>
        <h2 className="font-semibold text-xl">Venue Content</h2>
        <p className="mt-1 text-slate-600 text-sm">
          Control venue facilities and customer-facing rules from one place.
        </p>
      </div>

      <div className="rounded-md border border-slate-200 bg-white p-4">
        <label className="block max-w-xl">
          <span className="font-medium text-slate-700 text-sm">Venue</span>
          <select
            className="form-input mt-2"
            onChange={(event) => {
              setSelectedVenueId(event.target.value);
              resetRuleForm();
            }}
            value={selectedVenueId}
          >
            {venues.map((venue) => (
              <option key={venue.venue_id} value={venue.venue_id}>
                {venue.name} - {venue.city}
              </option>
            ))}
          </select>
        </label>
        {selectedVenue && (
          <p className="mt-3 text-slate-500 text-sm">
            {selectedVenue.name} content will appear in the mobile venue detail screen.
          </p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-md border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">Amenities</h3>
              <p className="mt-1 text-slate-500 text-sm">Attach master facilities to this venue.</p>
            </div>
            <button
              className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!selectedVenueId || saveAmenitiesMutation.isPending}
              onClick={() => saveAmenitiesMutation.mutate()}
              type="button"
            >
              <Save className="h-4 w-4" />
              Save
            </button>
          </div>

          <div className="mt-4 space-y-2">
            <QueryState error={amenitiesError} isLoading={isAmenitiesLoading} />
            {!isAmenitiesLoading &&
              !amenitiesError &&
              amenities.map((amenity) => (
                <label
                  className="flex items-center justify-between gap-3 rounded-md border border-slate-200 px-3 py-2 text-sm"
                  key={amenity.amenity_id}
                >
                  <span>
                    <span className="font-medium">{amenity.name}</span>
                    {amenity.icon_name && (
                      <span className="ml-2 text-slate-500 text-xs">{amenity.icon_name}</span>
                    )}
                  </span>
                  <input
                    checked={selectedAmenityIds.includes(amenity.amenity_id)}
                    className="h-4 w-4 accent-slate-950"
                    onChange={() => toggleAmenity(amenity.amenity_id)}
                    type="checkbox"
                  />
                </label>
              ))}
            {!isAmenitiesLoading && !amenitiesError && amenities.length === 0 && (
              <p className="text-slate-500 text-sm">Create amenities first.</p>
            )}
          </div>

          {saveAmenitiesMutation.error && (
            <p className="mt-3 text-red-600 text-sm">{saveAmenitiesMutation.error.message}</p>
          )}
        </section>

        <section className="space-y-4">
          <form
            className="space-y-3 rounded-md border border-slate-200 bg-white p-4"
            onSubmit={(event) => {
              event.preventDefault();
              saveRuleMutation.mutate();
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold">{editingRule ? "Edit rule" : "Create rule"}</h3>
                <p className="mt-1 text-slate-500 text-sm">Rules, notes, or policies for guests.</p>
              </div>
              {editingRule && (
                <button
                  className="rounded-md border border-slate-200 px-3 py-2 font-medium text-slate-700 text-sm hover:bg-slate-50"
                  onClick={resetRuleForm}
                  type="button"
                >
                  Cancel edit
                </button>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-[1fr_120px]">
              <input
                className="form-input"
                onChange={(event) => setRuleForm({ ...ruleForm, title: event.target.value })}
                placeholder="Rule title"
                value={ruleForm.title}
              />
              <input
                className="form-input"
                min={0}
                onChange={(event) =>
                  setRuleForm({ ...ruleForm, sortOrder: Number(event.target.value) })
                }
                placeholder="Sort"
                type="number"
                value={ruleForm.sortOrder}
              />
            </div>
            <input
              className="form-input"
              onChange={(event) => setRuleForm({ ...ruleForm, iconName: event.target.value })}
              placeholder="Icon name optional"
              value={ruleForm.iconName}
            />
            <textarea
              className="form-input min-h-24 resize-y"
              onChange={(event) => setRuleForm({ ...ruleForm, description: event.target.value })}
              placeholder="Description"
              value={ruleForm.description}
            />
            <label className="flex items-center gap-2">
              <input
                checked={ruleForm.isActive}
                className="h-4 w-4 accent-slate-950"
                onChange={(event) => setRuleForm({ ...ruleForm, isActive: event.target.checked })}
                type="checkbox"
              />
              <span className="font-medium text-slate-700 text-sm">Active</span>
            </label>

            {saveRuleMutation.error && (
              <p className="text-red-600 text-sm">{saveRuleMutation.error.message}</p>
            )}

            <button
              className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-3 py-2 font-medium text-sm text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
              disabled={!canSaveRule || saveRuleMutation.isPending}
              type="submit"
            >
              <Plus className="h-4 w-4" />
              {saveRuleMutation.isPending ? "Saving..." : "Save rule"}
            </button>
          </form>

          <div className="overflow-hidden rounded-md border border-slate-200 bg-white">
            <QueryState error={rulesError} isLoading={isRulesLoading} />
            {!isRulesLoading && !rulesError && (
              <table className="w-full text-left text-sm">
                <thead className="border-slate-200 border-b bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Rule</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {rules.map((rule) => (
                    <tr key={rule.rule_id}>
                      <td className="px-4 py-3">
                        <p className="font-medium">{rule.title}</p>
                        <p className="mt-1 text-slate-500 text-xs">{rule.description}</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={rule.is_active ? "active" : "inactive"} />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 px-2.5 py-1.5 font-medium text-slate-700 text-xs hover:bg-slate-50"
                            onClick={() => setEditingRule(rule)}
                            type="button"
                          >
                            <Edit className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-2.5 py-1.5 font-medium text-red-700 text-xs hover:bg-red-50"
                            disabled={deleteRuleMutation.isPending}
                            onClick={() => deleteRuleMutation.mutate(rule.rule_id)}
                            type="button"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            {!isRulesLoading && !rulesError && rules.length === 0 && (
              <p className="p-5 text-slate-500 text-sm">No venue rules yet.</p>
            )}
          </div>

          {deleteRuleMutation.error && (
            <p className="text-red-600 text-sm">{deleteRuleMutation.error.message}</p>
          )}
        </section>
      </div>
    </section>
  );
}
