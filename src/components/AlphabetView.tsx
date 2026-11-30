import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faBullseye, faFont } from '@fortawesome/free-solid-svg-icons';
import { ScreenHeader } from './ui';
import type { LessonContent } from '../services/dataService';

interface AlphabetViewProps {
  title: string;
  description: string;
  content: LessonContent[];
  onBack: () => void;
  onStartQuiz: () => void;
}

const groupStyles: Record<string, { label: string; badge: string; tile: string }> = {
  letter: {
    label: 'Consonants & Letters',
    badge: 'bg-forest-100 text-forest-800',
    tile: 'bg-white border-forest-200 hover:border-forest-500',
  },
  vowel: {
    label: 'Vowels',
    badge: 'bg-lake-100 text-lake-800',
    tile: 'bg-white border-lake-200 hover:border-lake-500',
  },
  syllable: {
    label: 'Syllables',
    badge: 'bg-sun-100 text-sun-800',
    tile: 'bg-white border-sun-200 hover:border-sun-500',
  },
};

function groupConsecutiveSyllables(items: LessonContent[]): { label: string; items: LessonContent[] }[] {
  const groups: { label: string; items: LessonContent[] }[] = [];
  for (const item of items) {
    const last = groups[groups.length - 1];
    if (last && last.label === item.english.replace(/^Syllable /, '').charAt(0)) {
      last.items.push(item);
    } else {
      groups.push({
        label: item.english.replace(/^Syllable /, '').charAt(0),
        items: [item],
      });
    }
  }
  return groups;
}

export function AlphabetView({ title, description, content, onBack, onStartQuiz }: AlphabetViewProps) {
  const letters = content.filter((c) => c.kind === 'letter');
  const vowels = content.filter((c) => c.kind === 'vowel');
  const syllables = content.filter((c) => c.kind === 'syllable');
  const syllableGroups = groupConsecutiveSyllables(syllables);

  const renderTiles = (items: LessonContent[], tileClass: string) => (
    <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
      {items.map((item) => (
        <div
          key={item.id}
          className={`rounded-xl border-2 ${tileClass} transition-all duration-200 hover:scale-105 hover:shadow-md aspect-square flex flex-col items-center justify-center`}
        >
          <span className="text-2xl md:text-3xl font-bold text-ink-900">{item.kikuyu}</span>
        </div>
      ))}
    </div>
  );

  return (
    <div className="screen-enter max-w-3xl mx-auto">
      <ScreenHeader
        title={title}
        subtitle={description}
        onBack={onBack}
        backLabel="Back to Lessons"
        icon={<FontAwesomeIcon icon={faFont} className="text-2xl text-forest-600" />}
      />

      <div className="space-y-8">
        {/* Letters */}
        {letters.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <h3 className="text-lg font-bold text-ink-900">Letters</h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${groupStyles.letter.badge}`}>
                {letters.length}
              </span>
            </div>
            {renderTiles(letters, groupStyles.letter.tile)}
          </section>
        )}

        {/* Vowels */}
        {vowels.length > 0 && (
          <section>
            <div className="flex items-center gap-3 mb-4">
              <h3 className="text-lg font-bold text-ink-900">Vowels</h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${groupStyles.vowel.badge}`}>
                {vowels.length}
              </span>
            </div>
            {renderTiles(vowels, groupStyles.vowel.tile)}
          </section>
        )}

        {/* Syllables — grouped by consonant */}
        {syllableGroups.map((group) => (
          <section key={group.label}>
            <div className="flex items-center gap-3 mb-4">
              <h3 className="text-lg font-bold text-ink-900 capitalize">
                {group.label} syllables
              </h3>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${groupStyles.syllable.badge}`}>
                {group.items.length}
              </span>
            </div>
            {renderTiles(group.items, groupStyles.syllable.tile)}
          </section>
        ))}
      </div>

      {/* CTA */}
      <div className="mt-8 card p-6 border-sun-200 bg-sun-50/50">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-sun-400 rounded-xl flex items-center justify-center flex-shrink-0">
            <FontAwesomeIcon icon={faBullseye} className="text-xl text-ink-900" />
          </div>
          <div className="flex-1">
            <p className="text-lg font-bold text-ink-900 mb-1">Ready for the quiz?</p>
            <p className="text-ink-500 mb-4 text-sm leading-relaxed">
              Test what you've learned about the Kikuyu alphabet, vowels, and syllables.
            </p>
            <button
              onClick={onStartQuiz}
              className="btn btn-primary px-6 py-3 flex items-center gap-2"
            >
              <FontAwesomeIcon icon={faBullseye} className="text-base" />
              Start Quiz
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          onClick={onBack}
          className="btn btn-secondary px-5 py-3 flex items-center gap-2"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="text-base" />
          Back to Lessons
        </button>
      </div>
    </div>
  );
}
