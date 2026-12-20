export interface LanguageAccent {
  gradient: string;
  text: string;
  bg: string;
  border: string;
  iconBg: string;
}

export const languageAccents: Record<string, LanguageAccent> = {
  kalenjin: {
    gradient: 'from-forest-600 to-forest-800',
    text: 'text-forest-700',
    bg: 'bg-forest-50',
    border: 'border-forest-300',
    iconBg: 'from-forest-600 to-forest-800',
  },
  kikuyu: {
    gradient: 'from-sun-400 to-sun-600',
    text: 'text-sun-700',
    bg: 'bg-sun-50',
    border: 'border-sun-300',
    iconBg: 'from-sun-400 to-sun-600',
  },
  luo: {
    gradient: 'from-lake-500 to-lake-800',
    text: 'text-lake-700',
    bg: 'bg-lake-50',
    border: 'border-lake-300',
    iconBg: 'from-lake-500 to-lake-800',
  },
  kamba: {
    gradient: 'from-sun-500 to-forest-700',
    text: 'text-sun-700',
    bg: 'bg-sun-50',
    border: 'border-sun-300',
    iconBg: 'from-sun-500 to-forest-700',
  },
  luhya: {
    gradient: 'from-forest-400 to-forest-700',
    text: 'text-forest-700',
    bg: 'bg-forest-50',
    border: 'border-forest-300',
    iconBg: 'from-forest-400 to-forest-700',
  },
  gusii: {
    gradient: 'from-sun-400 to-lake-800',
    text: 'text-lake-700',
    bg: 'bg-lake-50',
    border: 'border-lake-300',
    iconBg: 'from-sun-400 to-lake-800',
  },
  somali: {
    gradient: 'from-lake-600 to-forest-800',
    text: 'text-lake-700',
    bg: 'bg-lake-50',
    border: 'border-lake-300',
    iconBg: 'from-lake-600 to-forest-800',
  },
};

export function getAccent(languageId: string): LanguageAccent {
  return languageAccents[languageId] || languageAccents.kalenjin;
}
