# Adds the "Can download server backups" permission (dashboard Backups page).
# Only the model options change; no table or column is touched.

from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('home', '0048_socialmedia_tiktok_threads'),
    ]

    operations = [
        migrations.AlterModelOptions(
            name='sitesettings',
            options={'permissions': [('download_server_backups', 'Can download server backups')], 'verbose_name': 'Site Setting', 'verbose_name_plural': 'Site Settings'},
        ),
    ]
