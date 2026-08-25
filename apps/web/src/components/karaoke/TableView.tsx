import { LessonBlock, HanCharacter } from '@tamthientu/types';

interface TableViewProps {
  blocks: LessonBlock[];
  currentIndex: number;
  onCellClick: (index: number) => void;
}

const ROWS: Array<{ key: string; label: string; getValue: (char: HanCharacter) => string }> = [
  { key: 'hanzi', label: 'Chữ Hán', getValue: (c) => c.hanzi },
  { key: 'pinyin', label: 'Pinyin', getValue: (c) => c.pinyin },
  { key: 'hanviet', label: 'Hán Việt', getValue: (c) => c.hanViet },
  { key: 'meaning', label: 'Nghĩa Việt', getValue: (c) => c.meaningVi },
  { key: 'english', label: 'English', getValue: (c) => c.english || '' },
  { key: 'emoji', label: 'Icon', getValue: (c) => c.emoji || '' },
];

function getRowClass(key: string): string {
  return key;
}

function getCellClasses(key: string, index: number, currentIndex: number): string {
  const base = `cell ${key}`;
  if (index === currentIndex) return `${base} active`;
  if (index < currentIndex) return `${base} passed`;
  return base;
}

export function TableView({ blocks, currentIndex, onCellClick }: TableViewProps) {
  return (
    <main id="tableView" className="view show" role="region" aria-label="Table view">
      {blocks.map((block) => (
        <section key={block.id} className="block" id={block.id}>
          <div className="block-head">
            <div className="block-title">{block.title}</div>
            <div className="block-count">
              Từ {block.characters[0]?.id ? Number(block.characters[0].id.split('-')[1]) + 1 : block.order * 8 + 1}–{' '}
              {block.order * 8 + block.characters.length}
            </div>
          </div>
          <div className="table-wrap">
            <table className="table" role="grid">
              <tbody>
                {ROWS.map((row) => (
                  <tr key={row.key} className={getRowClass(row.key)}>
                    <th className="row-label" scope="row">{row.label}</th>
                    {block.characters.map((char, charIndex) => {
                      const globalIndex = block.order * 8 + charIndex;
                      return (
                        <td
                          key={char.id}
                          id={`${row.key}-${globalIndex}`}
                          className={getCellClasses(row.key, globalIndex, currentIndex)}
                          onClick={() => onCellClick(globalIndex)}
                          role="gridcell"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onCellClick(globalIndex);
                            }
                          }}
                        >
                          {row.getValue(char)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </main>
  );
}