import { useState } from "react";
import type { Absence } from "@/entities/absences/types";
import CalendarIcon from "@/shared/icons/calendar-icon";
import { FilterBar, type FilterOption } from "@/shared/ui/filter-bar";
import Section from "@/widgets/section/ui/section";
import CreateAbsence from "./create-absence";
import AbsencesDropdownTable from "./absences-dropdown-table";

interface Props {
  allData: Absence[];
  todayData: Absence[];
}

const DATE_FILTER_OPTIONS: FilterOption[] = [
  { label: "전체", value: "all" },
  { label: "오늘", value: "today" },
];

const AbsencesSectionContent = ({ allData, todayData }: Props) => {
  const [selected, setSelected] = useState(DATE_FILTER_OPTIONS[1].value);

  return (
    <Section
      title="외박자 관리"
      description="장기 외박하는 학생들을 관리하세요!"
      icon={<CalendarIcon size={24} />}
      collapseHeaderOnScroll
      headerOptions={
        <>
          <div className="lg:hidden">
            <CreateAbsence size="small" />
          </div>
          <FilterBar
            options={DATE_FILTER_OPTIONS}
            selected={selected}
            onChange={setSelected}
            variant="segment"
            className="hidden xl:flex"
          />
        </>
      }
      mobileFilter={
        <FilterBar options={DATE_FILTER_OPTIONS} selected={selected} onChange={setSelected} />
      }
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain xl:px-10">
        <AbsencesDropdownTable
          data={selected === "all" ? allData : todayData}
          allData={allData}
          sortBy={selected === "all" ? "startDate" : "studentNum"}
        />
      </div>
    </Section>
  );
};

export default AbsencesSectionContent;
