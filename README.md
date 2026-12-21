# 개인 홈페이지 — Jekyll 버전

기존 어두운 차콜 디자인을 유지하며, 글과 디자인을 분리한 GitHub Pages용 소스 파일입니다.

## 처음 한 번: GitHub에 올리기

1. ZIP 압축을 푼 후 안쪽 파일과 폴더를 확인합니다.
2. GitHub의 기존 `아이디.github.io` Repository에서 **Code → Add file → Upload files**를 선택합니다.
3. 압축을 푼 파일 및 폴더 전체를 저장소 최상단에 드래그합니다. **portfolio-jekyll이라는 상위 폴더 자체가 아니라 그 안의 내용물**을 올립니다.
4. 기존 index.html은 새 index.html로 덮어쓰게 됩니다. 기존 README.md도 새 README.md로 바뀝니다. 기존 파일을 보존하고 싶으면 먼저 별도로 백업합니다.
5. Commit changes를 누릅니다.
6. Settings → Pages에서 Source가 Deploy from a branch, Branch가 main, Folder가 / (root)인지 확인합니다. 이미 그렇다면 변경할 필요가 없습니다.
7. Repository의 Actions에서 배포 완료 여부를 확인하고 기존 사이트를 새로고침합니다.
8. 기존 저장소에 .nojekyll 파일이 있다면 Jekyll 처리를 막으므로 제거해야 합니다. 이 압축파일에는 .nojekyll이 없습니다.

GitHub Pages가 Jekyll을 빌드하므로 압축을 푼 뒤 index.html을 PC에서 직접 더블클릭하는 방식으로는 완성된 페이지를 확인할 수 없습니다.

## 어떤 파일을 편집할까?

| 편집 대상 | 파일 |
|---|---|
| 이름, 소속, 사진 파일명, 관심 분야 | `_config.yml` |
| 자기소개 글 | `_includes/bio.md` |
| CV | `cv.md` |
| 연락처 | `contact.md` |
| Projects / Musings 글 | `_posts` 안의 .md |
| 목록 페이지 설명 | `projects.html`, `musings.html`의 description |
| 디자인 | `assets/style.css` |

## 새로운 Musings 글 작성하기

GitHub에서 `_posts` 폴더를 열고 Add file → Create new file을 선택합니다. 파일 이름은 실제 게시일을 이용해 `YYYY-MM-DD-영문제목.md` 형식으로 씁니다. 저장소 최상단에서 만들 경우 파일명에 `_posts/`를 붙입니다.

예시:

```markdown
---
layout: post
title: "On Curiosity"
category: musings
description: "A short thought about curiosity."
---

오늘 문득 호기심에 관한 생각이 들었다.

글의 내용은 이곳에 자유롭게 작성하면 된다.

**중요한 내용**은 굵게 표시할 수 있다.
```

Projects 글이면 `category: projects`를 사용합니다. `topic: "Physics · Research"` 같은 항목은 선택 사항입니다. Commit하면 새 글이 목록에 최신순으로 추가되고, 독립적인 글 페이지도 만들어집니다.

## 사진과 수식

사진은 `assets/images` 폴더에 업로드한 후 다음처럼 사용합니다.

```markdown
![설명]({{ '/assets/images/figure.jpg' | relative_url }})
```

글 상단에 대표 사진을 넣으려면 front matter에 다음을 추가합니다.

```yaml
cover: /assets/images/figure.jpg
caption: "Figure description"
```

프로필 사진은 `assets/images/profile.jpg`를 업로드하고 `_config.yml`의 profile_image 값을 `"/assets/images/profile.jpg"`로 지정합니다.

수식을 사용할 글의 front matter에 `math: true`를 지정하면 MathJax CDN 스크립트가 로드되도록 구성했습니다. 본문에 LaTeX 수식을 작성할 수 있습니다.

```markdown
$$
P(x)=\frac{\lambda}{2}e^{-\lambda |x|}
$$
```

## 샘플 정리하기

- 현재 CV, 3개 Projects 및 1개 Musings 글은 **샘플**입니다. 게시 전 내용을 검토하세요.
- 예시 글은 목록과 상세 페이지에 표시됩니다. 자신의 글로 수정한 후에는 front matter에서 `example: true`를 삭제하면 예시 안내가 사라지고 작성 날짜가 표시됩니다.
- 아직 공개하고 싶지 않은 글은 `published: false`를 추가하거나 별도의 비공개 저장소에 보관하세요. 공개 GitHub 저장소의 원본 Markdown 파일 자체는 웹사이트에서 감추더라도 공개되므로 민감한 정보는 올리지 마세요.
- 예시의 날짜는 배치 테스트를 위한 날짜이지 실제 작성일이 아닙니다.
- 글을 추가할 때는 템플릿이나 CSS를 수정할 필요가 없습니다.

참고: GitHub Pages Jekyll 공식 문서
https://docs.github.com/en/pages/setting-up-a-github-pages-site-with-jekyll/adding-content-to-your-github-pages-site-using-jekyll
