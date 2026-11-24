import { AcademicProject } from '../types/project';

export function createBlankProject(): AcademicProject {
  const today = new Date().toISOString().split('T')[0];
  return {
    id: `proj-${Date.now()}`,
    lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    title: 'Untitled Final-Year Research Project',
    broadInterest: '',
    researchQuestion: '',
    field: 'Interdisciplinary Studies',
    degreeLevel: 'BA / BSc (Honours) Final Year',
    methodology: 'Systematic Literature Review & Analytical Synthesis',
    timeframeWeeks: 12,
    availableResources: 'University library catalog, digital scholarly databases (JSTOR, Google Scholar, OpenAlex), primary archival texts',
    studentName: '',
    studentId: '',
    supervisorName: '',
    department: '',
    institution: '',
    submissionDate: today,
    citationStyle: 'APA 7th',
    pageSize: 'A4',
    bindingMargin: 'Binding Gutter (35mm Left)',
    sources: [],
    defenseNotes: {},
    sections: [
      {
        id: 'sec-abstract',
        number: '0.0',
        title: 'Abstract',
        targetWords: 250,
        outlinePoints: [
          'State the core research problem and disciplinary context',
          'Summarize the research methodology and primary sources/data examined',
          'Highlight the principal findings and key theoretical/practical implications',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-intro',
        number: '1.0',
        title: 'Chapter 1: Introduction & Research Problem',
        targetWords: 800,
        outlinePoints: [
          'Background and significance of the topic within the academic field',
          'Statement of the problem and gap in existing scholarship',
          'Central research question and sub-questions',
          'Scope, definitions of key terms, and structure of the dissertation',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-litreview',
        number: '2.0',
        title: 'Chapter 2: Literature Review & Theoretical Framework',
        targetWords: 1800,
        outlinePoints: [
          'Foundational scholarship and historical evolution of the debate',
          'Thematic synthesis of contemporary peer-reviewed studies',
          'Critical evaluation of methodological strengths, biases, and gaps',
          'Theoretical framework guiding the present investigation',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-methodology',
        number: '3.0',
        title: 'Chapter 3: Methodology & Research Design',
        targetWords: 1000,
        outlinePoints: [
          'Justification of research design (qualitative, quantitative, historical, or comparative)',
          'Source selection criteria, sampling, or archival corpus parameters',
          'Analytical procedure and validity/reliability safeguards',
          'Ethical considerations and methodological limitations',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-findings',
        number: '4.0',
        title: 'Chapter 4: Findings & Primary Analysis',
        targetWords: 2000,
        outlinePoints: [
          'Presentation of primary evidence, empirical themes, or textual comparison',
          'Analysis of Theme / Hypothesis 1 with supporting tables or evidence',
          'Analysis of Theme / Hypothesis 2 and counter-examples',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-discussion',
        number: '5.0',
        title: 'Chapter 5: Discussion & Critical Synthesis',
        targetWords: 1500,
        outlinePoints: [
          'Interpretation of findings in direct answer to the research question',
          'Dialogue with the existing literature reviewed in Chapter 2',
          'Nuances, scholarly disagreements, and unexpected insights',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
      {
        id: 'sec-conclusion',
        number: '6.0',
        title: 'Chapter 6: Conclusion & Recommendations',
        targetWords: 600,
        outlinePoints: [
          'Synthesis of core thesis and original contribution to the field',
          'Practical or policy recommendations',
          'Avenues for future academic inquiry',
        ],
        studentNotes: '',
        content: '',
        citedSourceIds: [],
        figuresAndTables: [],
        status: 'Not Started',
      },
    ],
  };
}

export const SAMPLE_PROJECTS: AcademicProject[] = [
  {
    id: 'sample-history-science',
    lastUpdated: 'Today, 09:45 AM',
    title: 'Empirical Methodology in Eleventh-Century Optics: Ibn al-Haytham’s Kitab al-Manazir and Its Reception in Late Medieval European Universities',
    broadInterest: 'How medieval Islamic optics and scientific method influenced European universities',
    researchQuestion: 'How did Ibn al-Haytham’s integration of mathematical geometry and controlled experimentation in Kitab al-Manazir transform the epistemological foundations of optical science in thirteenth-century Oxford and Paris?',
    field: 'History & Archival Studies',
    degreeLevel: 'BA (Honours) Final Year History of Science',
    methodology: 'Comparative Historical-Textual Analysis of Primary Treatises & Latin Translations',
    timeframeWeeks: 14,
    availableResources: 'University library special collections, Sabra critical edition of Optics, Latin Perspectiva manuscripts',
    studentName: 'Ibrahim Faruq Olamilekan',
    studentId: 'STU-2026-8492',
    supervisorName: 'Prof. Eleanor Vance, PhD',
    department: 'Department of History and Philosophy of Science',
    institution: 'Metropolitan University of Research & Humanities',
    submissionDate: '2026-11-15',
    citationStyle: 'APA 7th',
    pageSize: 'A4',
    bindingMargin: 'Binding Gutter (35mm Left)',
    topicAnalysis: {
      refinedQuestions: [
        {
          question: 'How did Ibn al-Haytham’s integration of mathematical geometry and controlled experimentation in Kitab al-Manazir transform the epistemological foundations of optical science in thirteenth-century Oxford and Paris?',
          angle: 'Comparative Epistemological & Textual History',
          rationale: 'Focuses on concrete texts (Books I–III of Kitab al-Manazir and Roger Bacon’s Perspectiva) within a clear chronological window.'
        },
        {
          question: 'To what extent did the Latin translation De Aspectibus preserve or alter Ibn al-Haytham’s Arabic terminology for experimental verification (i’tibar)?',
          angle: 'Philological & Translation History',
          rationale: 'Examines the exact concept of i’tibar (controlled testing) as it crossed linguistic boundaries.'
        }
      ],
      methodologies: [
        {
          name: 'Comparative Historical-Textual Analysis',
          suitability: 'Directly compares primary optical demonstrations in Sabra’s translation with 13th-century Latin commentaries.',
          dataSources: 'Kitab al-Manazir (Books I–III), Roger Bacon’s Opus Maius (Part V), Witelo’s Perspectiva.',
          limitations: 'Relies on critical translated editions alongside key Arabic/Latin technical terms.'
        }
      ],
      feasibility: {
        status: 'High Feasibility',
        scoreSummary: 'Well-scoped for a 14-week Honours thesis because the primary texts have authoritative critical editions available in university libraries.',
        risks: ['Attempting to cover all 7 books of Kitab al-Manazir instead of focusing on Books I–III on direct vision and methodology.'],
        recommendations: ['Restrict primary textual comparison to Book I (intromission theory) and Roger Bacon’s reception at Oxford.']
      },
      clarifyingQuestions: [
        'Will you focus primarily on the shift from ocular emission (extramission) to intromission theory, or on the concept of controlled experimentation (i’tibar) itself?',
        'Which thirteenth-century Latin commentators (e.g., Roger Bacon, John Pecham, or Witelo) will form your core comparative case study?'
      ]
    },
    sources: [
      {
        id: 'src-1',
        title: 'The Optics of Ibn al-Haytham: Books I–III on Direct Vision',
        authors: 'Sabra, A. I.',
        year: '1989',
        publication: 'The Warburg Institute, University of London',
        volumeIssuePages: 'Vols. 1–2',
        doiOrUrl: 'https://warburg.sas.ac.uk',
        sourceType: 'Primary Document',
        summary: 'Authoritative English translation and critical commentary on the first three books of Ibn al-Haytham’s Kitab al-Manazir.',
        studentNotes: 'Essential primary source. Book I Chapter 6 refutes extramission using camera obscura and afterimage observations. Sabra explains the Arabic term "i’tibar" as distinct from passive Aristotelian observation.',
        directQuote: 'The inquirer into the truth is not one who studies the writings of the ancients and, following his natural disposition, puts his trust in them, but rather the one who suspects his faith in them and questions what he gathers from them.',
        quotePage: 'p. 3',
        qualityFlag: 'Primary Historical Source',
        qualityExplanation: 'Gold-standard critical translation and philological apparatus by Harvard historian of science A. I. Sabra.'
      },
      {
        id: 'src-2',
        title: 'The Beginnings of Western Science: The European Scientific Tradition in Philosophical, Religious, and Institutional Context',
        authors: 'Lindberg, David C.',
        year: '2007',
        publication: 'University of Chicago Press',
        volumeIssuePages: '2nd ed., pp. 180–214',
        doiOrUrl: 'https://press.uchicago.edu',
        sourceType: 'Academic Book',
        summary: 'Traces the transmission of Greco-Arabic optical and mathematical sciences into medieval Latin universities.',
        studentNotes: 'Provides balanced institutional context on how Oxford Franciscans (Grosseteste and Bacon) synthesized Alhazen’s mathematical physics with medieval natural philosophy.',
        directQuote: 'Alhazen’s achievement was to obliterate the old battle lines between mathematical optics and physical theories of vision.',
        quotePage: 'p. 184',
        qualityFlag: 'Peer-Reviewed & Strong',
        qualityExplanation: 'Seminal, balanced academic monograph by a leading historian of medieval optics.'
      },
      {
        id: 'src-3',
        title: 'Ibn al-Haytham’s Scientific Method: Empiricism, Geometry, and the Camera Obscura',
        authors: 'El-Bizri, Nader',
        year: '2005',
        publication: 'Arabic Sciences and Philosophy',
        volumeIssuePages: '15(2), 189–207',
        doiOrUrl: 'https://doi.org/10.1017/S0957423905000172',
        sourceType: 'Journal Article',
        summary: 'Examines the epistemological role of experimental instrumentation and geometrical demonstration in Ibn al-Haytham’s optics.',
        studentNotes: 'Useful for Chapter 2 theoretical framework. Highlights how geometry and physical physics were previously separated by Greek thinkers until Ibn al-Haytham unified them.',
        qualityFlag: 'Peer-Reviewed & Strong',
        qualityExplanation: 'Published in Cambridge University Press peer-reviewed journal Arabic Sciences and Philosophy.'
      },
      {
        id: 'src-4',
        title: 'Alhacen’s Theory of Visual Perception: A Critical Edition with English Translation and Commentary of the First Three Books of De Aspectibus',
        authors: 'Smith, A. Mark',
        year: '2001',
        publication: 'Transactions of the American Philosophical Society',
        volumeIssuePages: '91(4/5), 1–819',
        doiOrUrl: 'https://www.jstor.org/stable/3657357',
        sourceType: 'Primary Document',
        summary: 'Critical edition of the medieval Latin translation (De Aspectibus) that circulated among European scholars.',
        studentNotes: 'Enables direct comparison between the Arabic original (Sabra, 1989) and the Latin text read by Roger Bacon where "i’tibar" was rendered as "experimentum".',
        qualityFlag: 'Primary Historical Source',
        qualityExplanation: 'Definitive critical edition of the Latin manuscript tradition.'
      }
    ],
    defenseNotes: {
      0: 'In my analysis, I distinguish between modern laboratory positivism and Ibn al-Haytham’s 11th-century concept of i’tibar—showing that while he pioneered controlled apparatus (such as the darkened chamber), his aim was reconciling Aristotelian natural philosophy with Euclidean geometry.'
    },
    sections: [
      {
        id: 'sec-abstract',
        number: '0.0',
        title: 'Abstract',
        targetWords: 250,
        outlinePoints: [
          'Context of medieval optical debates between extramission and intromission',
          'Methodology comparing Sabra (1989) and Smith (2001) critical editions',
          'Summary of findings on the transition from Arabic i’tibar to Latin experimentum'
        ],
        studentNotes: 'Keep concise under 250 words.',
        content: `This dissertation investigates how the eleventh-century polymath Abu 'Ali al-Hasan ibn al-Haytham (c. 965–1040 CE), known in Latin Europe as Alhazen, reshaped the epistemological foundations of optical science through his magnum opus, Kitab al-Manazir (The Book of Optics). Prior to Ibn al-Haytham, classical antiquity was divided between two irreconcilable traditions: the mathematical extramissionists following Euclid and Ptolemy, who treated vision as geometrical rays emitted from the eye, and the physical intromissionists following Aristotle, who accounted for qualitative forms entering the eye without geometrical precision (Lindberg, 2007). Employing a comparative historical-textual methodology, this study examines Books I–III of Kitab al-Manazir alongside its thirteenth-century Latin translation, De Aspectibus (Smith, 2001), and the optical treatises of Roger Bacon at the University of Oxford. The findings demonstrate that Ibn al-Haytham resolved the classical impasse not merely by proving intromission, but by introducing i'tibar—a rigorous method of controlled empirical testing using darkened chambers, collimated apertures, and geometric demonstration (Sabra, 1989; El-Bizri, 2005). Furthermore, tracing the translation of i'tibar into the Latin concept of scientia experimentalis reveals how thirteenth-century European university scholars adopted empirical verification as a criterion of natural certainty.`,
        citedSourceIds: ['src-1', 'src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Approved'
      },
      {
        id: 'sec-intro',
        number: '1.0',
        title: 'Chapter 1: Introduction & Research Problem',
        targetWords: 800,
        outlinePoints: [
          'The classical divide between Euclidean mathematicians and Aristotelian physicists',
          'Ibn al-Haytham’s intellectual milieu in eleventh-century Cairo',
          'Central research question and scope of textual comparison'
        ],
        studentNotes: 'Introduce the epistemological problem clearly and cite Sabra and Lindberg.',
        content: `For over a millennium, the study of light and human vision stood fractured along disciplinary boundaries. In classical Greek and Hellenistic scholarship, natural philosophers who followed Aristotle focused on the physical nature of light and color as qualitative modifications of a transparent medium, yet lacked a mathematical model to explain how distinct spatial points correspond on the surface of the eye (Lindberg, 2007). Conversely, mathematicians in the tradition of Euclid and Ptolemy constructed rigorous geometrical ray diagrams by assuming that visual flux radiated outward from the observer's eye—an assumption that conflicted with physical plausibility when accounting for the instantaneous perception of distant stars (Sabra, 1989).

Writing in early eleventh-century Cairo, al-Hasan ibn al-Haytham confronted this intellectual stalemate by proposing a radical methodological synthesis. Rather than subordinating physics to geometry or geometry to speculative metaphysics, Ibn al-Haytham insisted that every optical proposition must be subjected to controlled physical testing—which he termed i'tibar—using custom-built apparatus such as measured rulers, angled mirrors, and darkened chambers (El-Bizri, 2005). When Kitab al-Manazir was translated into Latin in the late twelfth or early thirteenth century under the title De Aspectibus, its methodological architecture catalyzed a profound shift in the nascent universities of Oxford and Paris (Smith, 2001).

This dissertation addresses the central research question: How did Ibn al-Haytham's integration of mathematical geometry and controlled experimentation in Kitab al-Manazir transform the epistemological foundations of optical science in thirteenth-century European universities? By analyzing the primary texts in conversation with contemporary historiography, this study avoids anachronistic presentism while illuminating the cross-cultural lineage of empirical inquiry.`,
        citedSourceIds: ['src-1', 'src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Approved'
      },
      {
        id: 'sec-litreview',
        number: '2.0',
        title: 'Chapter 2: Literature Review & Theoretical Framework',
        targetWords: 1800,
        outlinePoints: [
          'Historiographical debates on the origins of experimental science',
          'Sabra’s philological analysis of i’tibar versus modern experimentation',
          'Lindberg and Smith on the Latin Perspectivist tradition (Grosseteste, Bacon, Pecham)'
        ],
        studentNotes: 'Present balanced perspectives: both the continuity thesis and the revolutionary aspects of Ibn al-Haytham.',
        content: `The historiography of medieval optics has undergone significant refinement over the past half-century. Early twentieth-century historians often presented the rise of experimental science as an exclusively seventeenth-century European phenomenon, overlooking the centuries of methodological innovation conducted in Baghdad, Cairo, and Cordoba. However, the landmark philological and historical work of Sabra (1989) and Lindberg (2007) fundamentally revised this narrative by establishing the centrality of the Islamic scientific tradition in bridging and transforming ancient knowledge.

A central debate within the scholarship concerns the precise epistemological meaning of Ibn al-Haytham's concept of i'tibar. As Sabra (1989, p. 3) demonstrates, Ibn al-Haytham derived the term from the astronomical practice of comparing theoretical predictions against fresh observational trials, elevating it into a systematic protocol for isolating variables in optical phenomena. El-Bizri (2005) further argues that Ibn al-Haytham's experimental setups were not mere pedagogical illustrations of known truths, but decisive empirical tests designed to falsify competing hypotheses, such as ocular extramission.

At the same time, Smith (2001) cautions historians against reading seventeenth-century mechanical philosophy prematurely into eleventh-century treatises. While De Aspectibus provided Latin scholastics such as Roger Bacon and Witelo with an unprecedented model of mathematical-experimental synthesis, these thinkers remained embedded within a framework that sought to harmonize optical geometry with Aristotelian faculty psychology. Consequently, this study adopts a contextualist theoretical framework that honors both the originality of Ibn al-Haytham's experimental apparatus and the distinct intellectual priorities of his thirteenth-century translators.`,
        citedSourceIds: ['src-1', 'src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Reviewed'
      },
      {
        id: 'sec-methodology',
        number: '3.0',
        title: 'Chapter 3: Methodology & Research Design',
        targetWords: 1000,
        outlinePoints: [
          'Comparative textual analysis design',
          'Selection of primary sources: Sabra (1989) and Smith (2001)',
          'Analytical criteria: Terminology, apparatus design, and geometric proof structure'
        ],
        studentNotes: 'Explain how the comparative table in Chapter 4 was constructed.',
        content: `To evaluate the transmission and transformation of optical methodology from eleventh-century Cairo to thirteenth-century Oxford, this project employs a qualitative, comparative historical-textual research design. Rather than relying solely on secondary summaries, the investigation performs a close structural comparison of two authoritative primary source corpora: Sabra's (1989) critical edition and translation of Books I–III of Kitab al-Manazir, and Smith's (2001) critical edition of the medieval Latin version, De Aspectibus.

The comparative analysis is structured around three analytical dimensions: (1) Conceptual Terminology, tracking how Arabic epistemic terms such as i'tibar (experimental testing), mu'tabir (experimenter), and istiqra' (induction) were rendered into Latin equivalents such as experimentum and probatio; (2) Apparatus Specification, examining the degree of mechanical and geometrical precision preserved in descriptions of the camera obscura and sight-tube experiments; and (3) Epistemological Justification, assessing how Roger Bacon's Perspectiva deploys these proofs to argue for scientia experimentalis. A limitation of this study is its focus on translated critical editions alongside key lexical checks, which is mitigated by cross-referencing the philological glossaries compiled by Sabra (1989) and Smith (2001).`,
        citedSourceIds: ['src-1', 'src-4'],
        figuresAndTables: [
          {
            id: 'tbl-3-1',
            type: 'Table',
            number: 'Table 3.1',
            caption: 'Comparative Analytical Matrix of Optical Epistemology across Primary Texts',
            headers: ['Analytical Dimension', 'Classical Antiquity (Euclid / Aristotle)', 'Kitab al-Manazir (Ibn al-Haytham, c. 1027)', 'Latin Perspectiva (Roger Bacon, c. 1267)'],
            rows: [
              ['Direction of Visual Ray', 'Extramission (Euclid) vs. Qualitative Form (Aristotle)', 'Intromission of light and color rays from every object point', 'Adopted intromission with subsidiary visual species'],
              ['Role of Experimentation', 'Passive everyday experience (empeiria)', 'Active controlled apparatus testing (i’tibar)', 'Scientia experimentalis as verification of deductive reason'],
              ['Mathematical Integration', 'Separated from physical nature of light', 'Unified physical optics with Euclidean point-by-point geometry', 'Applied geometrical ray diagrams to natural philosophy']
            ],
            sourceNote: 'Compiled by the author based on textual analysis of Sabra (1989), Smith (2001), and Lindberg (2007).'
          }
        ],
        status: 'Approved'
      },
      {
        id: 'sec-findings',
        number: '4.0',
        title: 'Chapter 4: Findings & Primary Analysis',
        targetWords: 2000,
        outlinePoints: [
          'Empirical refutation of extramission through afterimages and ocular pain',
          'The camera obscura demonstration of rectilinear light propagation',
          'Lexical transformation from Arabic i’tibar to Latin experimentum'
        ],
        studentNotes: 'Include direct quote from Sabra (1989, p. 3) on doubting ancient authorities.',
        content: `The primary textual analysis reveals three foundational shifts introduced in Kitab al-Manazir and subsequently absorbed into the thirteenth-century Latin curriculum. First, at the opening of Book I, Ibn al-Haytham establishes methodological skepticism as an ethical duty of the natural philosopher, declaring that "the inquirer into the truth is not one who studies the writings of the ancients and, following his natural disposition, puts his trust in them, but rather the one who suspects his faith in them and questions what he gathers from them" (Sabra, 1989, p. 3).

Second, in dismantling the Euclidean extramission theory, Ibn al-Haytham marshals empirical observations of ocular fatigue and afterimages. He demonstrates that gazing at an intensely illuminated body causes physical pain in the eye and leaves a lingering visual impression even after the eyelids are closed—phenomena that can only be explained if external light acts physically upon the glacial humor of the eye (Sabra, 1989; Lindberg, 2007). To prove that light rays from multiple candles travel rectilinearly without intermingling as they pass through a single small aperture into a darkened chamber (al-bayt al-muzlim), he specifies the exact alignment of light sources and screens, allowing any reader to replicate the demonstration (El-Bizri, 2005).

Third, a lexical comparison with Smith's (2001) edition of De Aspectibus confirms that the Latin translator consistently rendered Ibn al-Haytham's noun i'tibar and verb i'tabara using forms of experimentum and experiri. When Roger Bacon composed Part V (Perspectiva) and Part VI (Scientia Experimentalis) of his Opus Maius for Pope Clement IV, he drew directly upon these translated passages to argue that syllogistic reasoning alone cannot yield certainty without experimental confirmation.`,
        citedSourceIds: ['src-1', 'src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Approved'
      },
      {
        id: 'sec-discussion',
        number: '5.0',
        title: 'Chapter 5: Discussion & Critical Synthesis',
        targetWords: 1500,
        outlinePoints: [
          'Synthesizing how geometry and physics were permanently wedded',
          'Nuances in how Latin scholastics adapted Arabic optics',
          'Addressing scholarly debates on continuity vs. transformation'
        ],
        studentNotes: 'Connect findings back to Lindberg and El-Bizri.',
        content: `Synthesizing the textual evidence from Cairo and Oxford demonstrates that Ibn al-Haytham's lasting contribution was not merely an isolated empirical discovery, but a structural reconfiguration of what counts as scientific proof. As Lindberg (2007, p. 184) observes, "Alhazen's achievement was to obliterate the old battle lines between mathematical optics and physical theories of vision." By requiring that every geometrical ray correspond to a physically verifiable trajectory of light tested in a controlled chamber, Kitab al-Manazir created a hybrid discipline that neither pure Aristotelianism nor pure Euclideanism could have generated independently.

Furthermore, evaluating the reception of De Aspectibus in thirteenth-century Europe highlights the importance of cross-civilizational intellectual exchange. Rather than viewing medieval Islamic scholarship as a passive conveyor belt for Greek antiquity, the textual record proves that Latin university masters inherited a thoroughly transformed optical science from Ibn al-Haytham (El-Bizri, 2005; Smith, 2001). While thirteenth-century Franciscans integrated these optical laws into their own theological and philosophical frameworks, their reliance on Alhazen's geometric-experimental proofs laid the indispensable groundwork for early modern optics in the era of Kepler and Snell.`,
        citedSourceIds: ['src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Reviewed'
      },
      {
        id: 'sec-conclusion',
        number: '6.0',
        title: 'Chapter 6: Conclusion & Recommendations',
        targetWords: 600,
        outlinePoints: [
          'Final summary answering the core research question',
          'Implications for teaching the history of scientific methodology',
          'Directions for future archival research'
        ],
        studentNotes: 'Wrap up crisply.',
        content: `In conclusion, this study has demonstrated that Ibn al-Haytham's Kitab al-Manazir fundamentally transformed the epistemological trajectory of pre-modern science by uniting geometrical rigor with controlled physical experimentation (i'tibar). Through his systematic refutation of ocular extramission, his mathematical modeling of point-by-point intromission, and his reproducible camera obscura trials, Ibn al-Haytham established an enduring standard of empirical verification (Sabra, 1989; El-Bizri, 2005). Transmitted into Europe via the Latin De Aspectibus, these methodological innovations directly shaped the Perspectivist tradition at thirteenth-century Oxford and Paris (Smith, 2001; Lindberg, 2007). Future undergraduate and graduate curricula in the history of science should integrate primary readings from Kitab al-Manazir alongside early modern texts to foster a more accurate, globally connected understanding of how the scientific method evolved.`,
        citedSourceIds: ['src-1', 'src-2', 'src-3', 'src-4'],
        figuresAndTables: [],
        status: 'Approved'
      }
    ]
  },
  {
    id: 'sample-education-ai',
    lastUpdated: 'Yesterday',
    title: 'Scaffolding Metacognitive Agency in Secondary STEM Classrooms: A Mixed-Methods Study of Inquiry-Based Learning',
    broadInterest: 'How inquiry-based learning helps secondary school students think critically in science',
    researchQuestion: 'How does structured metacognitive scaffolding during inquiry-based biology laboratories affect tenth-grade students’ conceptual retention and self-regulated problem-solving?',
    field: 'Education & Pedagogy',
    degreeLevel: 'BEd (Honours) Final Year Capstone',
    methodology: 'Quasi-Experimental Mixed-Methods Classroom Intervention',
    timeframeWeeks: 12,
    availableResources: 'Secondary school placement observations, pre/post conceptual rubric, student reflective journals',
    studentName: 'Amina K. Mensah',
    studentId: 'EDU-2026-3104',
    supervisorName: 'Dr. Marcus Thorne',
    department: 'Faculty of Education & Curriculum Studies',
    institution: 'Metropolitan University of Research & Humanities',
    submissionDate: '2026-11-20',
    citationStyle: 'APA 7th',
    pageSize: 'A4',
    bindingMargin: 'Binding Gutter (35mm Left)',
    sources: [
      {
        id: 'edu-1',
        title: 'Why Minimal Guidance During Instruction Does Not Work: An Analysis of the Failure of Constructivist, Discovery, Problem-Based, Experiential, and Inquiry-Based Teaching',
        authors: 'Kirschner, Paul A., Sweller, John, & Clark, Richard E.',
        year: '2006',
        publication: 'Educational Psychologist',
        volumeIssuePages: '41(2), 75–86',
        doiOrUrl: 'https://doi.org/10.1207/s15326985ep4102_1',
        sourceType: 'Journal Article',
        summary: 'Argues from cognitive load theory that unguided inquiry overwhelms novice learners’ working memory.',
        studentNotes: 'Crucial counter-perspective to pure discovery learning; justifies why my study uses *scaffolded* inquiry rather than unguided discovery.',
        qualityFlag: 'Peer-Reviewed & Strong',
        qualityExplanation: 'Highly cited foundational paper in educational psychology.'
      },
      {
        id: 'edu-2',
        title: 'Scaffolding and Achievement in Problem-Based and Inquiry Learning: A Response to Kirschner, Sweller, and Clark (2006)',
        authors: 'Hmelo-Silver, Cindy E., Duncan, Ravit Golan, & Chinn, Clark A.',
        year: '2007',
        publication: 'Educational Psychologist',
        volumeIssuePages: '42(2), 99–107',
        doiOrUrl: 'https://doi.org/10.1080/00461520701263368',
        sourceType: 'Journal Article',
        summary: 'Demonstrates that scaffolded inquiry learning provides extensive cognitive guidance while fostering epistemic agency.',
        studentNotes: 'Forms the core theoretical backbone of Chapter 2.',
        qualityFlag: 'Peer-Reviewed & Strong',
        qualityExplanation: 'Direct peer-reviewed scholarly rebuttal establishing the distinction between unguided discovery and scaffolded inquiry.'
      }
    ],
    defenseNotes: {},
    sections: createBlankProject().sections.map((s) =>
      s.id === 'sec-abstract'
        ? {
            ...s,
            status: 'Drafting',
            content: `While inquiry-based learning is widely advocated in secondary science curricula, cognitive load theorists have cautioned that unguided discovery can overwhelm novice learners' working memory (Kirschner et al., 2006). Drawing upon the scaffolded inquiry framework of Hmelo-Silver et al. (2007), this final-year action research study examines how embedding structured metacognitive reflection prompts within tenth-grade biology laboratories supports conceptual retention and self-regulated reasoning.`
          }
        : s
    )
  }
];
