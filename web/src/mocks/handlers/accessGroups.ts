/**
 * MSW handlers for access group API endpoints
 */

import { delay, HttpResponse, http } from "msw";
import type { components } from "@/types/api.generated";

type AccessGroupDto = components["schemas"]["AccessGroupDto"];
type AccessGroupDetailDto = components["schemas"]["AccessGroupDetailDto"];
type AccessGroupMemberDto = components["schemas"]["AccessGroupMemberDto"];
type AccessGroupGrantDto = components["schemas"]["AccessGroupGrantDto"];
type AccessGroupOidcMappingDto =
  components["schemas"]["AccessGroupOidcMappingDto"];
type AccessGroupRulesDto = components["schemas"]["AccessGroupRulesDto"];

interface MockGroup {
  id: string;
  name: string;
  description: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  members: AccessGroupMemberDto[];
  grants: AccessGroupGrantDto[];
  oidcMappings: AccessGroupOidcMappingDto[];
  rules: AccessGroupRulesDto;
}

const emptyRules = (): AccessGroupRulesDto => ({
  sharingTagMatch: "any",
  sharingTags: [],
  tagMatch: "any",
  tags: [],
  genreMatch: "any",
  genres: [],
  libraries: [],
});

const mockUsernames: Record<string, string> = {
  "admin-user-id": "admin",
  "maintainer-user-id": "maintainer",
  "reader-user-id": "reader",
};

const mockGroups: MockGroup[] = [
  {
    id: "group-everyone",
    name: "Everyone",
    description: "New users join this group automatically",
    isDefault: true,
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    members: [
      {
        userId: "maintainer-user-id",
        username: "maintainer",
        source: "manual",
        createdAt: "2024-01-01T00:00:00Z",
      },
      {
        userId: "reader-user-id",
        username: "reader",
        source: "manual",
        createdAt: "2024-01-02T00:00:00Z",
      },
    ],
    grants: [],
    oidcMappings: [],
    rules: emptyRules(),
  },
  {
    id: "group-kids",
    name: "Kids",
    description: "Only content tagged for children",
    isDefault: false,
    createdAt: "2024-02-01T00:00:00Z",
    updatedAt: "2024-02-10T00:00:00Z",
    members: [
      {
        userId: "reader-user-id",
        username: "reader",
        source: "oidc",
        createdAt: "2024-02-01T00:00:00Z",
      },
    ],
    grants: [
      {
        sharingTagId: "tag-kids",
        sharingTagName: "Kids",
        accessMode: "allow",
        createdAt: "2024-02-01T00:00:00Z",
      },
    ],
    oidcMappings: [
      {
        id: "mapping-family",
        oidcGroupName: "family-kids",
        createdAt: "2024-02-01T00:00:00Z",
      },
    ],
    rules: {
      ...emptyRules(),
      sharingTags: [
        { sharingTagId: "tag-kids", name: "Kids", accessMode: "allow" },
        { sharingTagId: "tag-mature", name: "Mature", accessMode: "deny" },
      ],
      genres: [{ name: "Horror", accessMode: "deny" }],
    },
  },
];

const ruleCount = (rules: AccessGroupRulesDto) =>
  rules.sharingTags.length +
  rules.tags.length +
  rules.genres.length +
  rules.libraries.length;

const toSummary = (group: MockGroup): AccessGroupDto => ({
  id: group.id,
  name: group.name,
  description: group.description,
  isDefault: group.isDefault,
  memberCount: group.members.length,
  grantCount: group.grants.length,
  ruleCount: ruleCount(group.rules),
  createdAt: group.createdAt,
  updatedAt: group.updatedAt,
});

const toDetail = (group: MockGroup): AccessGroupDetailDto => ({
  id: group.id,
  name: group.name,
  description: group.description,
  isDefault: group.isDefault,
  members: group.members,
  grants: group.grants,
  oidcMappings: group.oidcMappings,
  createdAt: group.createdAt,
  updatedAt: group.updatedAt,
});

const notFound = () =>
  HttpResponse.json({ error: "Access group not found" }, { status: 404 });

const findGroup = (groupId: unknown) =>
  mockGroups.find((group) => group.id === groupId);

export const accessGroupsHandlers = [
  http.get("/api/v1/access-groups", async () => {
    await delay(100);
    return HttpResponse.json(mockGroups.map(toSummary));
  }),

  http.post("/api/v1/access-groups", async ({ request }) => {
    await delay(100);
    const body = (await request.json()) as {
      name: string;
      description?: string | null;
      isDefault?: boolean;
    };
    const now = new Date().toISOString();
    const group: MockGroup = {
      id: `group-${Date.now()}`,
      name: body.name,
      description: body.description ?? null,
      isDefault: body.isDefault ?? false,
      createdAt: now,
      updatedAt: now,
      members: [],
      grants: [],
      oidcMappings: [],
      rules: emptyRules(),
    };
    mockGroups.push(group);
    return HttpResponse.json(toSummary(group), { status: 201 });
  }),

  http.get("/api/v1/access-groups/:groupId", async ({ params }) => {
    await delay(100);
    const group = findGroup(params.groupId);
    return group ? HttpResponse.json(toDetail(group)) : notFound();
  }),

  http.patch("/api/v1/access-groups/:groupId", async ({ params, request }) => {
    await delay(100);
    const group = findGroup(params.groupId);
    if (!group) return notFound();
    const body = (await request.json()) as {
      name?: string;
      description?: string | null;
      isDefault?: boolean;
    };
    if (body.name !== undefined) group.name = body.name;
    if (body.description !== undefined) group.description = body.description;
    if (body.isDefault !== undefined) group.isDefault = body.isDefault;
    group.updatedAt = new Date().toISOString();
    return HttpResponse.json(toSummary(group));
  }),

  http.delete("/api/v1/access-groups/:groupId", async ({ params }) => {
    await delay(100);
    const index = mockGroups.findIndex((group) => group.id === params.groupId);
    if (index === -1) return notFound();
    mockGroups.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(
    "/api/v1/access-groups/:groupId/members",
    async ({ params, request }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      const { userIds } = (await request.json()) as { userIds: string[] };
      const added: AccessGroupMemberDto[] = [];
      for (const userId of userIds) {
        if (group.members.some((member) => member.userId === userId)) continue;
        const member: AccessGroupMemberDto = {
          userId,
          username: mockUsernames[userId] ?? userId,
          source: "manual",
          createdAt: new Date().toISOString(),
        };
        group.members.push(member);
        added.push(member);
      }
      return HttpResponse.json(added);
    },
  ),

  http.delete(
    "/api/v1/access-groups/:groupId/members/:userId",
    async ({ params }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      group.members = group.members.filter(
        (member) => member.userId !== params.userId,
      );
      return new HttpResponse(null, { status: 204 });
    },
  ),

  http.post(
    "/api/v1/access-groups/:groupId/add-all-users",
    async ({ params }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      let added = 0;
      for (const [userId, username] of Object.entries(mockUsernames)) {
        if (group.members.some((member) => member.userId === userId)) continue;
        group.members.push({
          userId,
          username,
          source: "manual",
          createdAt: new Date().toISOString(),
        });
        added += 1;
      }
      return HttpResponse.json({ added });
    },
  ),

  http.get("/api/v1/access-groups/:groupId/rules", async ({ params }) => {
    await delay(100);
    const group = findGroup(params.groupId);
    return group ? HttpResponse.json(group.rules) : notFound();
  }),

  http.put(
    "/api/v1/access-groups/:groupId/rules",
    async ({ params, request }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      // The request names sharing tags and libraries by id only; the mock
      // keeps whatever display name it already had for them.
      const body = (await request.json()) as Partial<AccessGroupRulesDto>;
      group.rules = { ...emptyRules(), ...group.rules, ...body };
      return HttpResponse.json(group.rules);
    },
  ),

  http.post(
    "/api/v1/access-groups/:groupId/oidc-mappings",
    async ({ params, request }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      const { oidcGroupName } = (await request.json()) as {
        oidcGroupName: string;
      };
      const mapping: AccessGroupOidcMappingDto = {
        id: `mapping-${Date.now()}`,
        oidcGroupName,
        createdAt: new Date().toISOString(),
      };
      group.oidcMappings.push(mapping);
      return HttpResponse.json(mapping, { status: 201 });
    },
  ),

  http.delete(
    "/api/v1/access-groups/:groupId/oidc-mappings/:mappingId",
    async ({ params }) => {
      await delay(100);
      const group = findGroup(params.groupId);
      if (!group) return notFound();
      group.oidcMappings = group.oidcMappings.filter(
        (mapping) => mapping.id !== params.mappingId,
      );
      return new HttpResponse(null, { status: 204 });
    },
  ),
];
