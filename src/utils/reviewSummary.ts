import { ReviewRatings, SceneReview } from '../types/scene';

export interface AxisScore {
  key: keyof ReviewRatings;
  label: string;
  average: number;
}

export interface ComputedReviewSummary {
  totalReviews: number;
  overallAverage: number;
  axisScores: AxisScore[];
  mostPraised: string[];
  commonComplaints: string[];
  summarySentence: string;
}

const AXIS_LABELS: Record<keyof ReviewRatings, string> = {
  artistPerformance: 'Artist performance',
  soundQuality: 'Sound quality',
  crowdExperience: 'Crowd experience',
  organisation: 'Organisation',
  entryManagement: 'Entry management',
  stageVisibility: 'Stage visibility',
  valueForMoney: 'Value for money',
};

const COMPLAINT_KEYWORDS: { pattern: RegExp; label: string }[] = [
  { pattern: /queue|line|wait|slow entry|gate/i, label: 'Long entry queues' },
  { pattern: /exit|traffic|jam|parking|cab/i, label: 'Exit & post-show congestion' },
  { pattern: /expensive|overpriced|water|food|drink/i, label: 'Expensive food & beverages' },
  { pattern: /crowd|push|cramped|packed|tight/i, label: 'Dense crowd bottlenecking' },
  { pattern: /sound|bass|echo|speaker|volume/i, label: 'Inconsistent sound pockets' },
  { pattern: /view|pillar|sightline|screen|blocked/i, label: 'Blocked stage sightlines' },
];

export function computeReviewSummary(reviews: SceneReview[]): ComputedReviewSummary {
  if (reviews.length === 0) {
    return {
      totalReviews: 0,
      overallAverage: 0,
      axisScores: (Object.keys(AXIS_LABELS) as (keyof ReviewRatings)[]).map((key) => ({
        key,
        label: AXIS_LABELS[key],
        average: 0,
      })),
      mostPraised: [],
      commonComplaints: [],
      summarySentence:
        'No attendee reviews submitted yet. Be the first to share what the sound, entry flow, and crowd vibe were actually like.',
    };
  }

  const total = reviews.length;
  const overallAverage = Number(
    (reviews.reduce((sum, r) => sum + r.overallRating, 0) / total).toFixed(1)
  );

  const axisScores: AxisScore[] = (Object.keys(AXIS_LABELS) as (keyof ReviewRatings)[]).map(
    (key) => {
      const avg = reviews.reduce((sum, r) => sum + (r.ratings[key] || 0), 0) / total;
      return {
        key,
        label: AXIS_LABELS[key],
        average: Number(avg.toFixed(1)),
      };
    }
  );

  const sortedHigh = [...axisScores].sort((a, b) => b.average - a.average);
  const mostPraised = sortedHigh
    .filter((item) => item.average >= 4.0)
    .slice(0, 3)
    .map((item) => item.label);

  const complaintCandidates: string[] = [];
  const sortedLow = [...axisScores].sort((a, b) => a.average - b.average);
  for (const axis of sortedLow) {
    if (axis.average <= 3.4) {
      if (axis.key === 'entryManagement') complaintCandidates.push('Long entry queues');
      else if (axis.key === 'valueForMoney') complaintCandidates.push('High food & ticket pricing');
      else if (axis.key === 'organisation') complaintCandidates.push('Exit & queue organisation');
      else if (axis.key === 'stageVisibility') complaintCandidates.push('Limited stage visibility');
      else if (axis.key === 'soundQuality') complaintCandidates.push('Uneven sound quality');
      else if (axis.key === 'crowdExperience') complaintCandidates.push('Overcrowded sections');
    }
  }

  const combinedText = reviews.map((r) => r.comment || '').join(' ');
  for (const kw of COMPLAINT_KEYWORDS) {
    if (kw.pattern.test(combinedText) && !complaintCandidates.includes(kw.label)) {
      complaintCandidates.push(kw.label);
    }
  }

  const commonComplaints = complaintCandidates.slice(0, 3);

  let summarySentence = '';
  if (mostPraised.length > 0 && commonComplaints.length > 0) {
    summarySentence = `Attendees praised ${mostPraised
      .slice(0, 2)
      .map((s) => s.toLowerCase())
      .join(' and ')}, while several flagged ${commonComplaints
      .slice(0, 2)
      .map((s) => s.toLowerCase())
      .join(' and ')}.`;
  } else if (mostPraised.length > 0) {
    summarySentence = `Attendees consistently highlighted ${mostPraised
      .slice(0, 2)
      .map((s) => s.toLowerCase())
      .join(' and ')} across ${total} ${total === 1 ? 'review' : 'reviews'}.`;
  } else if (commonComplaints.length > 0) {
    summarySentence = `Feedback across ${total} ${
      total === 1 ? 'review' : 'reviews'
    } noted challenges with ${commonComplaints
      .slice(0, 2)
      .map((s) => s.toLowerCase())
      .join(' and ')}.`;
  } else {
    summarySentence = `Mixed attendee sentiment across ${total} ${
      total === 1 ? 'review' : 'reviews'
    } with balanced scores across performance and logistics.`;
  }

  return {
    totalReviews: total,
    overallAverage,
    axisScores,
    mostPraised,
    commonComplaints,
    summarySentence,
  };
}
