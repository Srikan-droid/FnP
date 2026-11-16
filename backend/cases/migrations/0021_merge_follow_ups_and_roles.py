from django.db import migrations


class Migration(migrations.Migration):
    """Joins the follow-up questions (0016, from server-deploy) with this branch's line after 0020
    (roles and department questionnaires); the two change different things. A database that had
    follow-ups before 0014 ran keeps them linked: 0014 copies them under each department's own copy
    of their parent."""

    dependencies = [
        ("cases", "0016_question_follow_ups"),
        ("cases", "0020_merge_outcome_review_and_roles"),
    ]

    operations = []
