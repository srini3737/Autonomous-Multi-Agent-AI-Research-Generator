from crewai import Task

def create_planning_task(agent, topic):
    return Task(
        description=(
            f'Develop a deep, multi-layered academic research outline for: "{topic}". '
            'The outline must be structured to support a long-form paper of 2500 words. '
            'Mandatory sections: Title, Abstract, Introduction, Background & Literature Review, '
            'Core Methodology, Real-world Applications, Ethical & Technical Challenges, '
            'Strategic Future Work, and Conclusion. '
            'For each section, provide specific sub-topics and bullet points that need to be addressed '
            'to ensure a comprehensive exploration of the subject matter.'
        ),
        expected_output='A highly detailed, hierarchal markdown outline including sub-sections and key thematic points.',
        agent=agent
    )
