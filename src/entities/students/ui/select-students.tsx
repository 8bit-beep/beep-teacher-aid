import type { Student } from "@/entities/students/types";

import SearchBar from "./search-bar";
import GradeAccordion from "./grade-accordion";
import { Button, modal } from "@beep-ds/ui";
import { useCloseAllOnHeaderClose } from "@/shared/hooks/use-close-all-on-header-close";
import { GRADES } from "@/shared/constants/grade";
import { useSearch } from "../hooks/use-search";
import StudentItem from "./student-item";

interface Props {
  selectedStudents: number[];
  toggleSelected: (studentId: number, student?: Student) => void;
  onDone: () => void;
  getLockedStatusName?: (student: Student) => string | undefined;
}

const SelectStudents = ({
  selectedStudents,
  toggleSelected,
  onDone,
  getLockedStatusName,
}: Props) => {
  const { onChange, query, result } = useSearch();
  const rootRef = useCloseAllOnHeaderClose<HTMLDivElement>();

  return (
    <div ref={rootRef} className="w-full flex flex-col gap-5">
      <SearchBar query={query} onChange={onChange} />
      <div className="w-full max-h-84 overflow-y-scroll">
        {result.length > 0
          ? result.map(student => (
              <StudentItem
                data={student}
                selectedStudents={selectedStudents}
                toggleSelected={toggleSelected}
                getLockedStatusName={getLockedStatusName}
                key={student.id}
              />
            ))
          : GRADES.map(grade => (
              <GradeAccordion
                grade={grade}
                selectedStudents={selectedStudents}
                toggleSelected={toggleSelected}
                getLockedStatusName={getLockedStatusName}
                key={grade}
              />
            ))}
      </div>
      <div className="w-full flex items-center gap-2">
        <Button
          buttonSize="large"
          buttonType="ghost"
          onClick={() => modal.close()}
          style={{ flex: 1 }}
        >
          뒤로 가기
        </Button>
        <Button buttonSize="large" buttonType="primary" onClick={onDone} style={{ flex: 1 }}>
          선택 완료
        </Button>
      </div>
    </div>
  );
};

export default SelectStudents;
