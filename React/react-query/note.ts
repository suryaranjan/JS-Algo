/*
1. it is used for server state management - data we are getting from server
useQuery - Get data
useMutation - post/put/patch/delete data

ex - 
const {data, isPending, isError, isFetching, error} = useQuery({
  queryKey: ["users"], users is the key to store cache
  queryFn: fn(function to get call to fetch data),
  staleTime: the time till which data is considered as fresh - 30000,
  gcTime: how long the unused cached data remain in memory, format: 5*60*1000,
  refetchOnWindowFocus: true,
  refetchOnMount: true,
  refetchOnReconnect: true
  refetchInterval: auto refresh after certain timeperiod
  enabled, conditional querying, no params no call
  retry, apply logic for what you want to retry
  placeholderData, 
  initialData,
  select: transform data what needs to return as response
})


const queryClient = useQueryClient();

const createUserMutation = useMutation({
  mutationFn: createUser,
  onMutate: (payload) => {
    queryClient.inavlidateQueries({  //this will invalidate the cache we have using users. as we created a new user. it will mark it as invalidate cache, so next time it will refetch
      queryKey: ["user"]
    }),
    queryClient.cancelQueries({
      queryKey: ["user"]
    }),
    queryClient.setQueryData(["users", data])
    queryClient.getQueryData(["user"])
  },
  onSuccess, //request succeded
  onError : (_error, _payload, context), //request failed -> queryClient.setQueryData(["users"],context.previousData)
  onSettled //kind of a finally
})
createUserMutation.mutate({
  useObject
})
