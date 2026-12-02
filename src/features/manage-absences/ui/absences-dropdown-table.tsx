import type { Absence } from "@/entities/absences/types";
import ChevronIcon from "@/shared/icons/chevron-icon";
import { studentCode } from "@/shared/utils/student-code";
import DropdownTable from "@/widgets/dropdown-table/ui/dropdown-table";
import { useMemo } from "react";
import AbsenceItem from "./absence-item";
import { useGetAbsenceReason } from "../hooks/use-get-absence-reason";

interface Props {
  data: Absence[] | { content?: Absence[] } | null | undefined;
  allData?: Absence[] | { content?: Absence[] } | null | undefined;
  // "startDate": 외박 시작일(가장 이른 일정) 오름차순 후 학번 순, "studentNum": 학번 오름차순
  sortBy?: "studentNum" | "startDate";
}

interface AbsenceRow {
  rowKey: string;
  absences: Absence[];
  attendTypeName: string;
  studentNum: string;
  studentName: string;
  sortStartDate: string;
}

interface AbsenceGroup {
  label: string;
  items: AbsenceRow[];
}

const GROUP_ORDER = ["외출", "외박"];

const toAbsenceArray = (value: Props["data"]): Absence[] => {
  if (Array.isArray(value)) {
    return value;
  }

  if (value && Array.isArray(value.content)) {
    return value.content;
  }

  return [];
};

const getEarliestStartDate = (absences: Absence[]) =>
  absences.reduce<string>(
    (earliest, absence) =>
      earliest === "" || absence.startDate < earliest ? absence.startDate : earliest,
    ""
  );

const AbsencesDropdownTable = ({ data, allData = data, sortBy = "studentNum" }: Props) => {
  const { nameById } = useGetAbsenceReason();
  const safeData = toAbsenceArray(data);
  const safeAllData = toAbsenceArray(allData);

  const groups = useMemo<AbsenceGroup[]>(() => {
    const grouped = new Map<string, AbsenceRow[]>();
    const absencesByStudentType = new Map<string, Map<string, Absence>>();

    const getTypeName = (absence: Absence) => nameById.get(absence.typeId) ?? "기타";

    const getStudentTypeKey = (typeName: string, studentId: number) => `${typeName}-${studentId}`;

    const getAbsenceKey = (absence: Absence) =>
      `${absence.source}-${absence.absenceId ?? `${absence.startDate}-${absence.endDate}`}`;

    [...safeAllData, ...safeData].forEach(absence => {
      const typeName = getTypeName(absence);

      absence.targetStudents.forEach(student => {
        const studentId = student.info?.id;

        if (!studentId) {
          return;
        }

        const key = getStudentTypeKey(typeName, studentId);
        const current = absencesByStudentType.get(key) ?? new Map();

        current.set(getAbsenceKey(absence), absence);
        absencesByStudentType.set(key, current);
      });
    });

    const startDateByRowKey = new Map<string, string>();

    safeData.forEach(absence => {
      absence.targetStudents.forEach(student => {
        const studentId = student.info?.id;

        if (!studentId) {
          return;
        }

        const key = getStudentTypeKey(getTypeName(absence), studentId);
        const current = startDateByRowKey.get(key);

        if (!current || absence.startDate < current) {
          startDateByRowKey.set(key, absence.startDate);
        }
      });
    });

    const compareRows = (a: AbsenceRow, b: AbsenceRow) => {
      if (sortBy === "startDate" && a.sortStartDate !== b.sortStartDate) {
        return a.sortStartDate.localeCompare(b.sortStartDate);
      }

      return a.studentNum.localeCompare(b.studentNum);
    };

    safeData.forEach(absence => {
      const attendTypeName = getTypeName(absence);
      const current = grouped.get(attendTypeName) ?? [];

      absence.targetStudents.forEach(student => {
        const studentId = student.info?.id;

        if (!student.info || !studentId) {
          return;
        }

        const rowKey = getStudentTypeKey(attendTypeName, studentId);

        if (current.some(row => row.rowKey === rowKey)) {
          return;
        }

        const absences = Array.from(absencesByStudentType.get(rowKey)?.values() ?? []);

        current.push({
          rowKey,
          absences,
          attendTypeName,
          studentNum: studentCode(student.info.grade, student.info.classNumber, student.info.num),
          studentName: student.name,
          sortStartDate: startDateByRowKey.get(rowKey) ?? getEarliestStartDate(absences),
        });
      });

      if (current.length > 0) {
        grouped.set(attendTypeName, current);
      }
    });

    return Array.from(grouped.entries())
      .map(([label, items]) => ({
        label,
        items: [...items].sort(compareRows),
      }))
      .sort((a, b) => {
        const aIndex = GROUP_ORDER.indexOf(a.label);
        const bIndex = GROUP_ORDER.indexOf(b.label);

        if (aIndex === -1 && bIndex === -1) {
          return 0;
        }

        if (aIndex === -1) {
          return 1;
        }

        if (bIndex === -1) {
          return -1;
        }

        return aIndex - bIndex;
      });
  }, [nameById, safeAllData, safeData, sortBy]);

  return (
    <DropdownTable
      data={groups}
      className="w-full"
      defaultOpen
      getKey={group => group.label}
      emptyContent={
        <div className="w-full flex items-center justify-center py-20 text-greyscale-50">
          외박 정보가 없습니다.
        </div>
      }
      renderTrigger={(group, _index, { isOpen, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="w-full h-13.5 px-3 flex items-center justify-between border-b border-greyscale-20 cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <p className="text-accent text-static-black">{group.label}</p>
            <p className="text-accent text-static-black">·</p>
            <p className="text-accent text-blue-light">{group.items.length}명</p>
          </div>
          <ChevronIcon size={16} className="text-static-black" rotate={isOpen ? 180 : 0} />
        </button>
      )}
      renderContent={group => (
        <div className="w-full">
          {group.items.map((row, index) => (
            <div
              key={row.rowKey}
              className={`${index % 2 === 0 ? "bg-[#EFF8FF]" : "bg-white"} lg:border-b lg:border-greyscale-20`}
            >
              <AbsenceItem
                data={row.absences}
                studentNum={row.studentNum}
                studentName={row.studentName}
              />
            </div>
          ))}
        </div>
      )}
    />
  );
};

export default AbsencesDropdownTable;
