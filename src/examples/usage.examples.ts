import { JobAggregator } from '../integrations/data.sources';
import { dataSourceConfigs } from '../config/data.sources';
import { FetchOptions } from '../integrations/data.sources';
import { KeywordAggregator } from '../utils/keyword.aggregator';

async function exampleUsage() {
  const aggregator = new JobAggregator(dataSourceConfigs);

  const searchOptions: FetchOptions = {
    keywords: 'JavaScript Developer React',
    location: 'New York',
    remote: false,
    salaryMin: 80000,
    salaryMax: 150000,
    limit: 20,
    page: 1
  };

  try {
    const result = await aggregator.searchJobs(searchOptions);
    
    console.log(`Found ${result.totalJobs} unique jobs`);
    console.log(`Data sources used: ${result.sources.map(s => s.source).join(', ')}`);
    
    result.jobs.forEach((job, index) => {
      console.log(`${index + 1}. ${job.title} at ${job.company}`);
      console.log(`   Location: ${job.location.display || 'Unknown'}`);
      console.log(`   Salary: ${job.salary ? `$${job.salary.min}-${job.salary.max}` : 'Not specified'}`);
      console.log(`   Keywords: ${job.keywords?.join(', ') || 'None'}`);
      console.log(`   Source: ${job.source}`);
      console.log(`   Posted: ${job.postedDate?.toLocaleDateString() || 'Unknown'}`);
      console.log('---');
    });

    return result;
  } catch (error) {
    console.error('Search failed:', error);
    throw error;
  }
}

async function specificSourceSearch() {
  const aggregator = new JobAggregator(dataSourceConfigs);

  if (aggregator.dataSourceManager.isEnabled('adzuna')) {
    const adzunaResult = await aggregator.dataSourceManager.fetchFromSource('adzuna', {
      keywords: 'Senior Software Engineer',
      limit: 10
    });
    
    console.log('Adzuna results:', adzunaResult.jobs.length);
    adzunaResult.errors?.forEach(error => console.error('Adzuna error:', error));
  }

  if (aggregator.dataSourceManager.isEnabled('findwork')) {
    const findworkResult = await aggregator.dataSourceManager.fetchFromSource('findwork', {
      keywords: 'Senior Software Engineer',
      limit: 10
    });
    
    console.log('FindWork results:', findworkResult.jobs.length);
    findworkResult.errors?.forEach(error => console.error('FindWork error:', error));
  }
}

async function realWorldScenario() {
  const aggregator = new JobAggregator(dataSourceConfigs);

  const searchResults = await aggregator.searchJobs({
    keywords: 'Frontend Developer',
    category: 'IT Jobs',
    remote: true,
    salaryMin: 90000,
    salaryMax: 180000,
    limit: 30
  });

  const jobs = searchResults.jobs;
  const sources = searchResults.sources;

  console.log('=== Search Summary ===');
  console.log(`Total unique jobs found: ${jobs.length}`);
  sources.forEach(source => {
    console.log(`${source.source}: ${source.jobs.length} jobs ${source.errors ? `(errors: ${source.errors.length})` : ''}`);
  });

  console.log('\n=== Job Analysis ===');
  
  const salaryStats = {
    count: 0,
    average: 0,
    min: Infinity,
    max: 0
  };

  const remoteCount = jobs.filter(job => job.remote).length;
  const companies = [...new Set(jobs.map(job => job.company))];

  jobs.forEach(job => {
    if (job.salary?.min) {
      salaryStats.count++;
      salaryStats.average += (job.salary.min + (job.salary.max || job.salary.min)) / 2;
      salaryStats.min = Math.min(salaryStats.min, job.salary.min);
      salaryStats.max = Math.max(salaryStats.max, job.salary.max || job.salary.min);
    }
  });

  if (salaryStats.count > 0) {
    salaryStats.average /= salaryStats.count;
  }

  console.log(`Average salary: $${Math.round(salaryStats.average).toLocaleString()}`);
  console.log(`Salary range: $${salaryStats.min.toLocaleString()} - $${salaryStats.max.toLocaleString()}`);
  console.log(`Remote positions: ${remoteCount}/${jobs.length} (${Math.round(remoteCount/jobs.length*100)}%)`);
  console.log(`Unique companies: ${companies.length}`);

  console.log('\n=== Top 5 Jobs by Salary ===');
  const topSalaryJobs = jobs
    .filter(job => job.salary?.min)
    .sort((a, b) => (b.salary?.max || b.salary?.min || 0) - (a.salary?.max || a.salary?.min || 0))
    .slice(0, 5);

  topSalaryJobs.forEach((job, index) => {
    console.log(`${index + 1}. ${job.title}`);
    console.log(`   Company: ${job.company}`);
    console.log(`   Salary: $${job.salary?.min?.toLocaleString()} - $${job.salary?.max?.toLocaleString()}`);
    console.log(`   Location: ${job.location.display}`);
    console.log(`   Remote: ${job.remote ? 'Yes' : 'No'}`);
    console.log(`   Keywords: ${job.keywords?.join(', ') || 'None'}`);
    console.log(`   Source: ${job.source}`);
    console.log('---');
  });
}

async function keywordAggregationExample() {
  const aggregator = new JobAggregator(dataSourceConfigs);

  const searchResults = await aggregator.searchJobs({
    keywords: 'Software Developer',
    limit: 50
  });

  const jobs = searchResults.jobs;
  
  // 生成关键词聚合
  const keywordAnalytics = KeywordAggregator.aggregateKeywords(jobs);
  
  console.log('=== Keyword Analytics ===');
  console.log(`Total Keywords: ${keywordAnalytics.totalKeywords}`);
  console.log(`Trending Keywords: ${keywordAnalytics.trendingKeywords.length}`);
  
  console.log('\n=== Top 10 Keywords ===');
  keywordAnalytics.topKeywords.slice(0, 10).forEach((keyword, index) => {
    console.log(`${index + 1}. ${keyword.keyword}`);
    console.log(`   Count: ${keyword.count} (${keyword.frequency.toFixed(1)}%)`);
    console.log(`   Sources: ${keyword.sources.join(', ')}`);
    console.log(`   Jobs with this keyword:`);
    
    keyword.jobs.slice(0, 3).forEach((job, jobIndex) => {
      console.log(`     ${jobIndex + 1}. ${job.title} at ${job.company}`);
    });
    
    console.log('---');
  });
  
  console.log('\n=== Keywords by Category ===');
  Object.entries(keywordAnalytics.keywordsByCategory).forEach(([category, keywords]) => {
    console.log(`\n${category.toUpperCase()} (${keywords.length} keywords):`);
    keywords.slice(0, 5).forEach(keyword => {
      console.log(`  - ${keyword.keyword} (${keyword.count})`);
    });
  });
  
  // 演示关键词搜索
  const reactJobs = KeywordAggregator.searchByKeyword(jobs, 'react');
  console.log(`\n=== Jobs with 'react' keyword ===`);
  console.log(`Found ${reactJobs.length} jobs matching 'react':`);
  reactJobs.slice(0,5).forEach((job, index) => {
    console.log(`${index + 1}. ${job.title} - ${job.company} (${job.source})`);
  });
  
  return keywordAnalytics;
}

async function keywordFilteringExample() {
  const aggregator = new JobAggregator(dataSourceConfigs);
  
  const searchResults = await aggregator.searchJobs({
    keywords: 'Full Stack Developer',
    remote: true,
    limit: 40
  });
  
  const jobs = searchResults.jobs;
  const keywordAnalytics = KeywordAggregator.aggregateKeywords(jobs);
  
  // 模拟用户选择多个关键词进行过滤
  const selectedKeywords = ['react', 'node.js', 'typescript', 'remote'];
  
  const filteredJobs = jobs.filter(job => {
    if (!job.keywords) return false;
    
    return selectedKeywords.some(selectedKeyword =>
      job.keywords.some(jobKeyword =>
        jobKeyword.toLowerCase().includes(selectedKeyword.toLowerCase())
      )
    );
  });
  
  console.log('=== Keyword Filtering Example ===');
  console.log(`Total jobs: ${jobs.length}`);
  console.log(`Selected keywords: ${selectedKeywords.join(', ')}`);
  console.log(`Filtered jobs: ${filteredJobs.length}`);
  
  console.log('\n=== Filtered Jobs ===');
  filteredJobs.slice(0, 10).forEach((job, index) => {
    const matchedKeywords = job.keywords?.filter(k =>
      selectedKeywords.some(sk => k.toLowerCase().includes(sk.toLowerCase()))
    ) || [];
    
    console.log(`${index + 1}. ${job.title}`);
    console.log(`   Company: ${job.company}`);
    console.log(`   Matched keywords: ${matchedKeywords.join(', ')}`);
    console.log(`   All keywords: ${job.keywords?.join(', ') || 'None'}`);
    console.log('---');
  });
  
  return { jobs, filteredJobs, keywordAnalytics };
}

export {
  exampleUsage,
  specificSourceSearch,
  realWorldScenario,
  keywordAggregationExample,
  keywordFilteringExample
};