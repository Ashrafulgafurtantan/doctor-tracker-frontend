"use client";

import { Pencil, SearchX, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { DataTable, SkeletonRows, Td, Th, Tr } from "@/components/ui/data-table";
import { IconButton } from "@/components/ui/icon-button";
import { Pagination } from "@/components/ui/pagination";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { ErrorPanel, StatePanel } from "@/components/ui/state-panel";
import { formatDate, localDayEnd, localDayStart } from "@/lib/format";
import { useListParams } from "@/lib/use-list-params";
import { useDoctorFilterOptions, useDoctors, type DoctorListQuery } from "./api";
import { LinkButton } from "./link-button";

const LIST_KEYS = [
  "search",
  "specialization",
  "hospital",
  "from",
  "to",
  "sort_by",
  "sort_order",
] as const;

// Value "" is the API default (create_time desc), so the URL stays clean for the common case.
const SORT_OPTIONS = [
  { value: "", label: "Newest first" },
  { value: "create_time:asc", label: "Oldest first" },
  { value: "name:asc", label: "Name A–Z" },
  { value: "name:desc", label: "Name Z–A" },
];

const COLUMNS = 8;

const toOptions = (values: string[] | undefined) =>
  (values ?? []).map((value) => ({ value, label: value }));

function DateFilter({
  id,
  label,
  value,
  min,
  max,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="w-full md:w-auto">
      <label htmlFor={id} className="mb-2 block text-xs text-text-secondary">
        {label}
      </label>
      <input
        id={id}
        type="date"
        value={value}
        min={min || undefined}
        max={max || undefined}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-md border border-border-strong bg-surface px-3 text-sm text-text tabular-nums transition-[border-color] duration-150 hover:border-text-muted md:w-auto"
      />
    </div>
  );
}

export function DoctorsList() {
  const router = useRouter();
  const { values, page, update, hasFilters } = useListParams(LIST_KEYS);
  const options = useDoctorFilterOptions();

  // A reversed range would be rejected by the API; drop the end date until it is fixed.
  const rangeInvalid = Boolean(values.from && values.to && values.from > values.to);

  const query = useMemo<DoctorListQuery>(() => {
    const sortBy = values.sort_by === "name" || values.sort_by === "create_time";
    const sortOrder = values.sort_order === "asc" || values.sort_order === "desc";
    return {
      page,
      search: values.search || undefined,
      specialization: values.specialization || undefined,
      hospital: values.hospital || undefined,
      start_date: values.from ? localDayStart(values.from) : undefined,
      end_date: values.to && !rangeInvalid ? localDayEnd(values.to) : undefined,
      sort_by: sortBy ? (values.sort_by as DoctorListQuery["sort_by"]) : undefined,
      sort_order: sortOrder ? (values.sort_order as DoctorListQuery["sort_order"]) : undefined,
    };
  }, [values, page, rangeInvalid]);

  const doctors = useDoctors(query);
  const rows = doctors.data?.data ?? [];
  const meta = doctors.data?.meta;
  const sortValue = values.sort_by ? `${values.sort_by}:${values.sort_order || "desc"}` : "";

  const clearFilters = () =>
    update({ search: "", specialization: "", hospital: "", from: "", to: "" });

  const addDoctor = (
    <LinkButton href="/doctors/new" variant="primary" className="max-sm:w-full">
      Add doctor
    </LinkButton>
  );

  let body;
  if (doctors.isPending) {
    body = (
      <DataTable caption="Doctors (loading)">
        <TableHead />
        <tbody>
          <SkeletonRows columns={COLUMNS} />
        </tbody>
      </DataTable>
    );
  } else if (doctors.isError) {
    body = <ErrorPanel error={doctors.error} onRetry={() => void doctors.refetch()} />;
  } else if (rows.length === 0) {
    body = hasFilters ? (
      <StatePanel
        icon={SearchX}
        title="No doctors match these filters"
        description="Try a different search or remove some filters."
        action={
          <Button size="compact" variant="secondary" onClick={clearFilters}>
            Clear filters
          </Button>
        }
      />
    ) : (
      <StatePanel
        icon={Stethoscope}
        title="No doctors yet"
        description="Add the first doctor to start assigning patients."
        action={addDoctor}
      />
    );
  } else {
    body = (
      <div className="flex flex-col gap-4">
        <div aria-busy={doctors.isPlaceholderData || undefined}>
          <DataTable caption="Doctors">
            <TableHead />
            <tbody>
              {rows.map((doctor) => (
                <Tr key={doctor.id}>
                  <Td className="min-w-48">
                    <Link
                      href={`/doctors/${doctor.id}`}
                      className="text-sm font-semibold text-text hover:text-primary hover:underline"
                    >
                      {doctor.name}
                    </Link>
                  </Td>
                  <Td>{doctor.specialization}</Td>
                  <Td className="min-w-40">{doctor.hospital}</Td>
                  <Td className="whitespace-nowrap tabular-nums">{doctor.phone}</Td>
                  <Td className="max-w-56">
                    <span className="block truncate" title={doctor.email}>
                      {doctor.email}
                    </span>
                  </Td>
                  <Td className="text-right tabular-nums">{doctor.patient_count}</Td>
                  <Td className="whitespace-nowrap tabular-nums">
                    {formatDate(doctor.create_time)}
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-2">
                      <LinkButton
                        href={`/doctors/${doctor.id}`}
                        size="compact"
                        aria-label={`View ${doctor.name}`}
                      >
                        View
                      </LinkButton>
                      <IconButton
                        label={`Edit ${doctor.name}`}
                        onClick={() => router.push(`/doctors/${doctor.id}/edit`)}
                      >
                        <Pencil aria-hidden size={16} strokeWidth={1.75} />
                      </IconButton>
                    </div>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </DataTable>
        </div>
        {meta && (
          <Pagination
            meta={meta}
            itemLabel="doctors"
            onPageChange={(next) => update({ page: next })}
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Doctors"
        description="Find doctors, review their patients and keep their details current."
        actions={addDoctor}
      />

      <section aria-label="Filter doctors" className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
          <SearchInput
            id="doctor-search"
            label="Search doctors"
            placeholder="Search name, specialty, hospital, email or phone"
            value={values.search}
            onChange={(search) => update({ search })}
          />
          <Select
            id="doctor-specialization"
            label="Specialization"
            hideLabel
            placeholder="All specializations"
            options={toOptions(options.data?.specializations)}
            value={values.specialization}
            onChange={(event) => update({ specialization: event.target.value })}
            className="w-full md:w-56"
          />
          <Select
            id="doctor-hospital"
            label="Hospital"
            hideLabel
            placeholder="All hospitals"
            options={toOptions(options.data?.hospitals)}
            value={values.hospital}
            onChange={(event) => update({ hospital: event.target.value })}
            className="w-full md:w-56"
          />
          <Select
            id="doctor-sort"
            label="Sort doctors"
            hideLabel
            options={SORT_OPTIONS}
            value={sortValue}
            onChange={(event) => {
              const [sortBy = "", sortOrder = ""] = event.target.value.split(":");
              update({ sort_by: sortBy, sort_order: sortOrder });
            }}
            className="w-full md:w-48"
          />
        </div>
        <div className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-end">
          <DateFilter
            id="doctor-from"
            label="Added from"
            value={values.from}
            max={values.to}
            onChange={(from) => update({ from })}
          />
          <DateFilter
            id="doctor-to"
            label="Added to"
            value={values.to}
            min={values.from}
            onChange={(to) => update({ to })}
          />
          {hasFilters && (
            <Button variant="secondary" onClick={clearFilters}>
              Clear filters
            </Button>
          )}
        </div>
        {rangeInvalid && (
          <p role="alert" className="text-xs text-danger">
            “Added from” must be on or before “Added to”. The end date is ignored until then.
          </p>
        )}
      </section>

      {body}
    </div>
  );
}

function TableHead() {
  return (
    <thead>
      <tr>
        <Th>Name</Th>
        <Th>Specialization</Th>
        <Th>Hospital</Th>
        <Th>Phone</Th>
        <Th>Email</Th>
        <Th className="text-right">Patients</Th>
        <Th>Added</Th>
        <Th className="text-right">
          <span className="sr-only">Actions</span>
        </Th>
      </tr>
    </thead>
  );
}
