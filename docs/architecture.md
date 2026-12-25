# Architecture

In the levels of the [C4 model](https://c4model.com). A change that makes one of these diagrams wrong also changes the
diagram, in the same pull request.

## 1. Context

```mermaid
flowchart LR
    person(["Person<br/><i>curious about an account</i>"])
    app["GitHub user data visualization<br/><i>page and API</i>"]
    github["GitHub API"]
    person -->|"searches, in the browser"| app
    app -->|"asks for the account and its repositories"| github
```

## 2. Containers

```mermaid
flowchart LR
    person(["Person"])
    subgraph app ["GitHub user data visualization"]
        page["Page<br/><i>Vue, vue-front, in GitHub Pages</i>"]
        network["Network of Vercel<br/><i>keeps each answer for an hour</i>"]
        api["API<br/><i>FastAPI, api, in Vercel</i>"]
    end
    github["GitHub API"]
    person -->|HTTPS| page
    page -->|JSON over HTTPS| network
    network -->|"what it doesn't have"| api
    api -->|"HTTPS, with our token"| github
```

There is no database. The API exists to keep the token of GitHub out of the browser, and to spend it as little as
possible.

## 3. How a search works

```mermaid
sequenceDiagram
    actor Person
    participant Page
    participant Vercel as Network of Vercel
    participant API
    participant GitHub
    Person->>Page: searches for an account
    alt seen in the last 5 minutes
        Page-->>Person: shows it at once
    else
        Page->>Vercel: the account, and its repositories
        alt asked by anyone in the last hour
            Vercel-->>Page: the answer that it kept
        else
            Vercel->>API: the request
            API->>API: limit of requests of each address
            API->>GitHub: what it doesn't remember
            GitHub-->>API: account, repositories
            API-->>Vercel: only the fields that the page uses
            Vercel-->>Page: the answer, kept for an hour
        end
        Page-->>Person: skeletons, and then the results
    end
```

The charts are calculated in the page, from the list of repositories.

## 4. From a change to production

```mermaid
flowchart LR
    branch["Branch"] -->|"pull request, CI"| main
    main -->|tests| deploy{{"Deploy workflow"}}
    main --> api["Vercel: API"]
    deploy --> page["GitHub Pages: page"]
    deploy --> tag["Tag and GitHub release<br/><i>if the version is new</i>"]
```
