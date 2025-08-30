export interface PresetQuery {
  name: string;
  query: string;
  variables: string;
  description: string;
  category: 'query' | 'mutation' | 'subscription' | 'introspection';
}

export const presetQueries: Record<string, PresetQuery> = {
  // Queries
  listProjects: {
    name: 'List Projects',
    category: 'query',
    description: 'Fetch a paginated list of projects',
    query: `query ListProjects($first: Int, $after: String) {
  projects(first: $first, after: $after) {
    totalCount
    edges {
      node {
        id
        name
        status
        budget
        tags
        ownerId
        createdAt
        updatedAt
      }
      cursor
    }
    pageInfo {
      hasNextPage
      hasPreviousPage
      startCursor
      endCursor
    }
  }
}`,
    variables: `{
  "first": 10,
  "after": null
}`
  },

  projectSummary: {
    name: 'Project Summary',
    category: 'query',
    description: 'Get project statistics and counts',
    query: `query ProjectSummary {
  projectSummary {
    totalProjects
    activeProjects
    archivedProjects
    draftProjects
    completedProjects
    totalBudget
    averageBudget
  }
  
  recentProjects: projects(first: 5, orderBy: {field: CREATED_AT, direction: DESC}) {
    edges {
      node {
        id
        name
        status
        createdAt
      }
    }
  }
}`,
    variables: '{}'
  },

  getProjectById: {
    name: 'Get Project by ID',
    category: 'query',
    description: 'Fetch a single project by its ID',
    query: `query GetProjectById($id: ID!) {
  project(id: $id) {
    id
    name
    description
    status
    tags
    budget
    dueDate
    ownerId
    createdAt
    updatedAt
    
    # Related data
    owner {
      id
      name
      email
    }
    
    tasks {
      id
      title
      status
      assignee {
        id
        name
      }
    }
  }
}`,
    variables: `{
  "id": "proj_apollo_001"
}`
  },

  filterProjects: {
    name: 'Filter Active Projects',
    category: 'query',
    description: 'Filter projects by status and other criteria',
    query: `query FilterProjects($status: ProjectStatus, $tags: [String!], $minBudget: Float, $maxBudget: Float) {
  projects(
    status: $status
    tags: $tags
    budget: { min: $minBudget, max: $maxBudget }
    first: 20
  ) {
    totalCount
    edges {
      node {
        id
        name
        status
        budget
        tags
        ownerId
        createdAt
      }
    }
  }
}`,
    variables: `{
  "status": "ACTIVE",
  "tags": ["frontend", "backend"],
  "minBudget": 5000,
  "maxBudget": 50000
}`
  },

  searchProjects: {
    name: 'Search Projects',
    category: 'query',
    description: 'Full-text search across projects',
    query: `query SearchProjects($query: String!, $first: Int = 10) {
  searchProjects(query: $query, first: $first) {
    totalCount
    edges {
      node {
        id
        name
        description
        status
        tags
        # Search highlighting
        _searchHighlights {
          field
          highlights
        }
      }
    }
  }
}`,
    variables: `{
  "query": "React GraphQL",
  "first": 10
}`
  },

  // Mutations
  createProject: {
    name: 'Create Project',
    category: 'mutation',
    description: 'Create a new project',
    query: `mutation CreateProject($input: CreateProjectInput!) {
  createProject(input: $input) {
    success
    message
    error
    project {
      id
      name
      status
      budget
      tags
      createdAt
      updatedAt
    }
  }
}`,
    variables: `{
  "input": {
    "name": "New GraphQL Project",
    "description": "A project created via the API tester",
    "status": "ACTIVE",
    "tags": ["graphql", "api", "test"],
    "budget": 25000,
    "ownerId": "user_123",
    "dueDate": "2024-12-31"
  }
}`
  },

  updateProject: {
    name: 'Update Project',
    category: 'mutation',
    description: 'Update an existing project',
    query: `mutation UpdateProject($id: ID!, $input: UpdateProjectInput!) {
  updateProject(id: $id, input: $input) {
    success
    message
    error
    project {
      id
      name
      status
      budget
      tags
      updatedAt
    }
  }
}`,
    variables: `{
  "id": "proj_apollo_001",
  "input": {
    "status": "COMPLETED",
    "budget": 30000,
    "tags": ["graphql", "api", "completed"]
  }
}`
  },

  deleteProject: {
    name: 'Delete Project',
    category: 'mutation',
    description: 'Soft delete a project',
    query: `mutation DeleteProject($id: ID!) {
  deleteProject(id: $id) {
    success
    message
    error
    deletedId
  }
}`,
    variables: `{
  "id": "proj_to_delete"
}`
  },

  bulkUpdateProjects: {
    name: 'Bulk Update Projects',
    category: 'mutation',
    description: 'Update multiple projects at once',
    query: `mutation BulkUpdateProjects($updates: [BulkProjectUpdate!]!) {
  bulkUpdateProjects(updates: $updates) {
    success
    message
    errors
    updatedCount
    updated {
      id
      name
      status
      updatedAt
    }
  }
}`,
    variables: `{
  "updates": [
    {
      "id": "proj_001",
      "input": { "status": "COMPLETED" }
    },
    {
      "id": "proj_002", 
      "input": { "status": "ARCHIVED" }
    }
  ]
}`
  },

  // Subscriptions
  projectUpdates: {
    name: 'Project Updates',
    category: 'subscription',
    description: 'Subscribe to real-time project updates',
    query: `subscription ProjectUpdates($projectId: ID) {
  projectUpdates(projectId: $projectId) {
    mutation
    node {
      id
      name
      status
      budget
      updatedAt
      updatedBy {
        id
        name
      }
    }
    previousValues {
      status
      budget
    }
  }
}`,
    variables: `{
  "projectId": null
}`
  },

  userActivityFeed: {
    name: 'User Activity Feed',
    category: 'subscription',
    description: 'Subscribe to user activity updates',
    query: `subscription UserActivityFeed($userId: ID!) {
  userActivity(userId: $userId) {
    id
    type
    description
    timestamp
    actor {
      id
      name
      avatar
    }
    target {
      ... on Project {
        id
        name
        status
      }
      ... on Task {
        id
        title
        status
      }
    }
  }
}`,
    variables: `{
  "userId": "user_123"
}`
  },

  systemNotifications: {
    name: 'System Notifications',
    category: 'subscription',
    description: 'Subscribe to system-wide notifications',
    query: `subscription SystemNotifications {
  systemNotifications {
    id
    type
    title
    message
    severity
    timestamp
    data
  }
}`,
    variables: '{}'
  },

  // Introspection Queries
  schemaOverview: {
    name: 'Schema Overview',
    category: 'introspection',
    description: 'Get basic schema information',
    query: `query SchemaOverview {
  __schema {
    queryType { name }
    mutationType { name }
    subscriptionType { name }
    
    types {
      name
      kind
      description
    }
  }
}`,
    variables: '{}'
  },

  fullIntrospection: {
    name: 'Full Schema Introspection',
    category: 'introspection',
    description: 'Complete schema introspection query',
    query: `query IntrospectionQuery {
  __schema {
    queryType { name }
    mutationType { name }
    subscriptionType { name }
    types {
      ...FullType
    }
    directives {
      name
      description
      locations
      args {
        ...InputValue
      }
    }
  }
}

fragment FullType on __Type {
  kind
  name
  description
  fields(includeDeprecated: true) {
    name
    description
    args {
      ...InputValue
    }
    type {
      ...TypeRef
    }
    isDeprecated
    deprecationReason
  }
  inputFields {
    ...InputValue
  }
  interfaces {
    ...TypeRef
  }
  enumValues(includeDeprecated: true) {
    name
    description
    isDeprecated
    deprecationReason
  }
  possibleTypes {
    ...TypeRef
  }
}

fragment InputValue on __InputValue {
  name
  description
  type { ...TypeRef }
  defaultValue
}

fragment TypeRef on __Type {
  kind
  name
  ofType {
    kind
    name
    ofType {
      kind
      name
      ofType {
        kind
        name
        ofType {
          kind
          name
          ofType {
            kind
            name
            ofType {
              kind
              name
              ofType {
                kind
                name
              }
            }
          }
        }
      }
    }
  }
}`,
    variables: '{}'
  },

  queryTypeFields: {
    name: 'Query Type Fields',
    category: 'introspection',
    description: 'List all available queries',
    query: `query QueryTypeFields {
  __schema {
    queryType {
      name
      description
      fields {
        name
        description
        type {
          name
          kind
        }
        args {
          name
          type {
            name
            kind
          }
          defaultValue
        }
      }
    }
  }
}`,
    variables: '{}'
  },

  mutationTypeFields: {
    name: 'Mutation Type Fields',
    category: 'introspection',
    description: 'List all available mutations',
    query: `query MutationTypeFields {
  __schema {
    mutationType {
      name
      description
      fields {
        name
        description
        type {
          name
          kind
        }
        args {
          name
          type {
            name
            kind
          }
          defaultValue
        }
      }
    }
  }
}`,
    variables: '{}'
  },

  // Advanced Queries
  complexProjectQuery: {
    name: 'Complex Project Query',
    category: 'query',
    description: 'Advanced query with multiple relations and fragments',
    query: `query ComplexProjectQuery($projectId: ID!, $includeArchived: Boolean = false) {
  project(id: $projectId) {
    ...ProjectDetails
    
    tasks(includeArchived: $includeArchived) {
      ...TaskInfo
    }
    
    team {
      ...TeamMemberInfo
    }
    
    milestones {
      id
      title
      dueDate
      status
      progress
    }
    
    budget {
      allocated
      spent
      remaining
      breakdown {
        category
        amount
        spent
      }
    }
  }
}

fragment ProjectDetails on Project {
  id
  name
  description
  status
  tags
  priority
  startDate
  dueDate
  progress
  createdAt
  updatedAt
  
  owner {
    ...UserInfo
  }
  
  settings {
    isPublic
    allowComments
    notificationsEnabled
  }
}

fragment TaskInfo on Task {
  id
  title
  description
  status
  priority
  estimatedHours
  actualHours
  dueDate
  createdAt
  
  assignee {
    ...UserInfo
  }
  
  labels {
    id
    name
    color
  }
}

fragment TeamMemberInfo on TeamMember {
  id
  role
  permissions
  joinedAt
  
  user {
    ...UserInfo
  }
}

fragment UserInfo on User {
  id
  name
  email
  avatar
  timezone
}`,
    variables: `{
  "projectId": "proj_apollo_001",
  "includeArchived": false
}`
  },

  // Error Testing
  syntaxError: {
    name: 'Syntax Error Test',
    category: 'query',
    description: 'Test query with intentional syntax error',
    query: `query SyntaxErrorTest {
  projects {
    id
    name
    # Missing closing brace intentionally
    status`,
    variables: '{}'
  },

  fieldError: {
    name: 'Field Error Test',
    category: 'query',
    description: 'Test query with non-existent field',
    query: `query FieldErrorTest {
  projects(first: 5) {
    edges {
      node {
        id
        name
        nonExistentField
        status
      }
    }
  }
}`,
    variables: '{}'
  }
};

export const getPresetsByCategory = (category: PresetQuery['category']) => {
  return Object.entries(presetQueries)
    .filter(([_, preset]) => preset.category === category)
    .reduce((acc, [key, preset]) => {
      acc[key] = preset;
      return acc;
    }, {} as Record<string, PresetQuery>);
};

export const getAllPresets = () => presetQueries;