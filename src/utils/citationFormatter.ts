import { AcademicSource, CitationStyle, ProjectSection } from '../types/project';

/**
 * Extracts primary author surname for in-text citation
 */
export function getPrimarySurname(authors: string): string {
  if (!authors || !authors.trim()) return 'Anonymous';
  const cleaned = authors.trim();
  if (cleaned.includes(',')) {
    return cleaned.split(',')[0].trim();
  }
  const parts = cleaned.split(' ');
  return parts[parts.length - 1];
}

/**
 * Formats an in-text citation according to the project's chosen style
 */
export function formatInTextCitation(
  source: AcademicSource,
  style: CitationStyle,
  indexInList: number = 1,
  pageNumber?: string
): string {
  const surname = getPrimarySurname(source.authors);
  const hasEtAl =
    source.authors.includes('&') ||
    source.authors.includes('and') ||
    (source.authors.match(/,/g) || []).length >= 2;
  const authorLabel = hasEtAl ? `${surname} et al.` : surname;
  const yr = source.year || 'n.d.';
  const pg = pageNumber || source.quotePage;

  switch (style) {
    case 'APA 7th':
      return pg ? `(${authorLabel}, ${yr}, p. ${pg})` : `(${authorLabel}, ${yr})`;
    case 'Harvard':
      return pg ? `(${authorLabel}, ${yr}: ${pg})` : `(${authorLabel}, ${yr})`;
    case 'MLA 9th':
      return pg ? `(${authorLabel} ${pg})` : `(${authorLabel})`;
    case 'Chicago 17th':
      return pg ? `(${authorLabel} ${yr}, ${pg})` : `(${authorLabel} ${yr})`;
    case 'IEEE':
      return pg ? `[${indexInList}, p. ${pg}]` : `[${indexInList}]`;
    default:
      return `(${authorLabel}, ${yr})`;
  }
}

/**
 * Formats a complete Bibliography / Reference list entry
 */
export function formatBibliographyEntry(
  source: AcademicSource,
  style: CitationStyle,
  indexInList: number = 1
): string {
  const authors = source.authors || 'Anonymous';
  const year = source.year || 'n.d.';
  const title = source.title || 'Untitled Work';
  const pub = source.publication || 'Academic Press';
  const vol = source.volumeIssuePages ? `, ${source.volumeIssuePages}` : '';
  const doi =
    source.doiOrUrl && !source.doiOrUrl.toLowerCase().includes('verify')
      ? ` ${source.doiOrUrl}`
      : '';

  switch (style) {
    case 'APA 7th':
      return `${authors} (${year}). ${title}. *${pub}*${vol}.${doi}`;
    case 'Harvard':
      return `${authors} (${year}) '${title}', *${pub}*${vol}.${doi ? ` Available at:${doi}` : ''}`;
    case 'MLA 9th':
      return `${authors}. "${title}." *${pub}*${vol}, ${year}.${doi}`;
    case 'Chicago 17th':
      return `${authors}. ${year}. "${title}." *${pub}*${vol}.${doi}`;
    case 'IEEE':
      return `[${indexInList}] ${authors}, "${title}," *${pub}*${vol}, ${year}.${doi}`;
    default:
      return `${authors} (${year}). ${title}. *${pub}*${vol}.${doi}`;
  }
}

/**
 * Finds which sections in the manuscript reference a given source
 * (either via citedSourceIds array or in-text surname/year occurrence)
 */
export function getSectionsUsingSource(
  source: AcademicSource,
  sections: ProjectSection[]
): ProjectSection[] {
  const surname = getPrimarySurname(source.authors).toLowerCase();
  return sections.filter((sec) => {
    if (sec.citedSourceIds.includes(source.id)) return true;
    const textLower = (sec.content || '').toLowerCase();
    return surname.length > 2 && textLower.includes(surname);
  });
}

/**
 * Calculates total word count across all sections
 */
export function countWords(text: string): number {
  if (!text || !text.trim()) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}
