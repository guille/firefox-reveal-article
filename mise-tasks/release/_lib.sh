# Sourced by the release tasks.

manifest=src/manifest.json
branch=master

if [[ -t 1 ]]; then
  bold=$'\e[1m' dim=$'\e[2m' red=$'\e[31m' green=$'\e[32m' yellow=$'\e[33m' reset=$'\e[0m'
else
  bold='' dim='' red='' green='' yellow='' reset=''
fi
die() { echo "${red}✗${reset} $*" >&2; exit 1; }
ok() { echo "${green}✓${reset} $*"; }
step() { echo "${dim}…${reset} $*"; }

require_publish_env() {
  [[ -n ${WEB_EXT_API_KEY:-} && -n ${WEB_EXT_API_SECRET:-} ]] ||
    die "WEB_EXT_API_KEY / WEB_EXT_API_SECRET not set; add your AMO API credentials to mise.local.toml"
  gh auth status >/dev/null 2>&1 || die "gh isn't logged in; run 'gh auth login'"
}

require_clean_master() {
  [[ $(git branch --show-current) == "$branch" ]] || die "not on $branch"
  [[ -z $(git status --porcelain) ]] || die "working tree is dirty; commit or stash first"
}
