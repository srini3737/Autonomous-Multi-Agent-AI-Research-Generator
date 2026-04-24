from crewai import Task

def create_analysis_task(agent):
    return Task(
        description=(
            'Perform a systemic analysis of the retrieved research papers. '
            'Identify (1) core technical achievements, (2) recurring methodological paradigms, '
            '(3) key industry or theoretical trends, and (4) critical research gaps. '
            'Your synthesis will directly inform the writing of the Background and Future Work sections.'
        ),
        expected_output='A thematic analysis report with clearly defined trend categories and gap analysis.',
        agent=agent
    )
