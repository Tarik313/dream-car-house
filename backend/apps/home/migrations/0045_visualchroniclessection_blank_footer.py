from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("home", "0044_visualchronicles_social_featured"),
    ]

    operations = [
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="archive_cta_label",
            field=models.CharField(blank=True, default="See All Gallery & Media", max_length=150, verbose_name="Footer CTA Label"),
        ),
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="archive_cta_url",
            field=models.CharField(blank=True, default="/gallery", max_length=255, verbose_name="Footer CTA Destination URL"),
        ),
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="archive_description",
            field=models.TextField(blank=True, default="", verbose_name="Footer Archive Description"),
        ),
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="archive_tag",
            field=models.CharField(blank=True, default="", max_length=100, verbose_name="Footer Archive Tag"),
        ),
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="stats_label",
            field=models.CharField(blank=True, default="Curated Masterpieces", max_length=100, verbose_name="Stats Label"),
        ),
        migrations.AlterField(
            model_name="visualchroniclessection",
            name="stats_number",
            field=models.CharField(blank=True, default="19+", max_length=50, verbose_name="Stats Number Badge"),
        ),
    ]
