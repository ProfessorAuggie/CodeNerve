"""Configure shared DSAlgo Lab and CodeNerve email OTP using the Supabase Management API. Python 3.9+."""
import argparse
import getpass
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

URL = "https://api.supabase.com/v1/projects/qscgzxvlidgpgojhiqod/config/auth"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def request(token, changes=None):
    payload = None if changes is None else json.dumps(changes).encode()
    req = urllib.request.Request(URL, data=payload, method="GET" if payload is None else "PATCH",
                                 headers={"Authorization": "Bearer " + token,
                                          "Content-Type": "application/json"})
    with urllib.request.build_opener(NoRedirect()).open(req, timeout=30) as response:
        return json.load(response)


def setting(name, private=False):
    value = os.getenv(name)
    if not value and sys.stdin.isatty():
        value = (getpass.getpass if private else input)(name + ": ")
    if not value or not value.strip():
        raise SystemExit("Missing " + name + ". No changes sent.")
    return value


def configuration(smtp=False):
    template = (Path(__file__).resolve().parents[1] / "supabase" / "email-otp.html").read_text(encoding="utf8").strip()
    if "{{ .Token }}" not in template:
        raise SystemExit("The email template needs an OTP placeholder.")
    fields = dict(external_email_enabled=True, external_email_magic_link_disabled=False,
                  mailer_autoconfirm=False, disable_signup=False)
    for name in ("confirmation", "magic_link"):
        fields[f"mailer_templates_{name}_content"] = template
        fields[f"mailer_subjects_{name}"] = "Your DSAlgo Lab and CodeNerve sign-in code"
    if smtp:
        fields.update(smtp_host=setting("SMTP_HOST"), smtp_port=setting("SMTP_PORT"),
                      smtp_user=setting("SMTP_USER"), smtp_admin_email=setting("SMTP_FROM"),
                      smtp_sender_name="DSAlgo Lab & CodeNerve", smtp_pass=setting("SMTP_PASS", True))
        if not fields["smtp_port"].isdigit() or not 1 <= int(fields["smtp_port"]) <= 65535:
            raise SystemExit("Invalid SMTP port.")
        if "@" not in fields["smtp_admin_email"]:
            raise SystemExit("SMTP_FROM must be a verified sender email address.")
    return fields


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--smtp", action="store_true", help="Configure a verified SMTP sender as well.")
    parser.add_argument("--check", action="store_true", help="Check the current configuration without writing.")
    args = parser.parse_args()
    changes = configuration(args.smtp)
    token = setting("SUPABASE_ACCESS_TOKEN", True).strip()
    current = request(token)
    expected = {k: v for k, v in changes.items() if k != "smtp_pass"}
    if not args.check and (args.smtp or any(current.get(k) != v for k, v in expected.items())):
        request(token, changes)
        current = request(token)
    missing = [k for k, v in expected.items() if current.get(k) != v]
    if missing:
        raise SystemExit("Settings still pending: " + ", ".join(missing))
    print("Shared DSAlgo Lab and CodeNerve email sign-in, signup and both code templates verified.")
    print("Custom SMTP configured. Test delivery." if current.get("smtp_host")
          else "Built-in sender only. Test with a project team email.")
    print("Test delivery on https://codenerve.vercel.app/login (Independent) and https://dsalgolab.vercel.app/.")


if __name__ == "__main__":
    try:
        main()
    except urllib.error.HTTPError as error:
        sys.exit(f"Supabase returned HTTP {error.code}. Check project access and Auth configuration.")
    except (OSError, ValueError):
        sys.exit("Could not verify the configuration. Check your connection and retry with --check.")
